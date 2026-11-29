"""
MERIDIAN SEC XBRL Provider (apps/api/sec_xbrl_provider.py)
Direct, deterministic SEC EDGAR regulatory ingestion.
Strictly adheres to SEC policies:
- User-Agent: MERIDIAN-Intelligence-Platform admin@meridian-intelligence.internal
- Max 10 requests/sec with exponential backoff on HTTP 429
- Submissions API: https://data.sec.gov/submissions/CIK{cik.zfill(10)}.json
- Company Facts API: https://data.sec.gov/api/xbrl/companyfacts/CIK{cik.zfill(10)}.json
- CIK Resolution from ticker symbols
- Restatement and amended filing (10-K/A, 10-Q/A) detection
"""

import json
import logging
import os
import time
import urllib.parse
import urllib.request
import urllib.error
from datetime import datetime
from typing import Any, Dict, List, Optional, Tuple

logger = logging.getLogger("meridian.sec_xbrl_provider")

DEFAULT_SEC_USER_AGENT = "MERIDIAN-Intelligence-Platform admin@meridian-intelligence.internal"

class SECRateLimiter:
    """Enforces SEC EDGAR policy: <= 10 requests/second with exponential backoff."""
    _last_request_time: float = 0.0
    _min_interval: float = 0.11  # ~9 req/sec to stay safely under 10/sec limit

    @classmethod
    def wait_if_needed(cls):
        now = time.time()
        elapsed = now - cls._last_request_time
        if elapsed < cls._min_interval:
            time.sleep(cls._min_interval - elapsed)
        cls._last_request_time = time.time()


class SECXBRLProvider:
    """
    Direct SEC EDGAR Submissions & XBRL Company Facts provider.
    """
    USER_AGENT = os.getenv("SEC_USER_AGENT", DEFAULT_SEC_USER_AGENT)

    WELL_KNOWN_CIKS = {
        "NVDA": "0001045810",
        "AAPL": "0000320193",
        "MSFT": "0000789019",
        "AMZN": "0001018724",
        "GOOGL": "0001652044",
        "GOOG": "0001652044",
        "META": "0001326801",
        "TSLA": "0001318605",
        "AMD": "0000002488",
        "INTC": "0000050863",
        "PLTR": "0001321655",
        "ORCL": "0001341439",
        "CRM": "0001108524",
        "SNOW": "0001640147"
    }

    _cached_ticker_cik_map: Optional[Dict[str, str]] = None

    @classmethod
    def resolve_cik(cls, ticker: str) -> Optional[str]:
        """
        Resolves ticker symbol to a 10-digit zero-padded CIK string.
        """
        if not ticker:
            return None
        clean_t = ticker.strip().upper()
        if clean_t in cls.WELL_KNOWN_CIKS:
            return cls.WELL_KNOWN_CIKS[clean_t]

        if cls._cached_ticker_cik_map and clean_t in cls._cached_ticker_cik_map:
            return cls._cached_ticker_cik_map[clean_t]

        # Query SEC official company_tickers.json
        try:
            SECRateLimiter.wait_if_needed()
            url = "https://www.sec.gov/files/company_tickers.json"
            req = urllib.request.Request(url, headers={"User-Agent": cls.USER_AGENT})
            with urllib.request.urlopen(req, timeout=4.0) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                mapping = {}
                for entry in data.values():
                    sym = entry.get("ticker", "").upper()
                    cik_val = entry.get("cik_str")
                    if sym and cik_val is not None:
                        mapping[sym] = str(cik_val).zfill(10)
                cls._cached_ticker_cik_map = mapping
                if clean_t in mapping:
                    return mapping[clean_t]
        except Exception as e:
            logger.warning(f"Could not load SEC company_tickers.json for {ticker}: {e}")

        return None

    @classmethod
    def _execute_sec_get(cls, url: str, max_retries: int = 3) -> Optional[Dict[str, Any]]:
        """
        Executes an HTTP GET against SEC EDGAR with rate-limiting and exponential backoff on 429.
        """
        backoff = 1.0
        for attempt in range(max_retries):
            try:
                SECRateLimiter.wait_if_needed()
                req = urllib.request.Request(url, headers={"User-Agent": cls.USER_AGENT})
                with urllib.request.urlopen(req, timeout=6.0) as resp:
                    if resp.status == 200:
                        return json.loads(resp.read().decode("utf-8"))
            except urllib.error.HTTPError as he:
                if he.code == 429:
                    logger.warning(f"SEC 429 rate limit hit for {url}. Backing off {backoff}s (attempt {attempt+1}/{max_retries})")
                    time.sleep(backoff)
                    backoff *= 2.0
                elif he.code == 404:
                    logger.info(f"SEC resource not found (404): {url}")
                    return None
                else:
                    logger.warning(f"SEC HTTP error {he.code} for {url}: {he}")
                    return None
            except Exception as e:
                logger.warning(f"SEC network error for {url}: {e}")
                time.sleep(0.5)

        return None

    @classmethod
    def get_submissions(cls, cik: str) -> Optional[Dict[str, Any]]:
        """
        Fetches SEC EDGAR Submissions API:
        https://data.sec.gov/submissions/CIK{cik.zfill(10)}.json
        Contains recent filings, accession numbers, forms (10-K, 10-Q, 10-K/A), and filing dates.
        """
        padded = str(cik).zfill(10)
        url = f"https://data.sec.gov/submissions/CIK{padded}.json"
        return cls._execute_sec_get(url)

    @classmethod
    def get_company_facts(cls, cik: str) -> Optional[Dict[str, Any]]:
        """
        Fetches SEC EDGAR Company Facts API:
        https://data.sec.gov/api/xbrl/companyfacts/CIK{cik.zfill(10)}.json
        Contains all standardized XBRL disclosures organized by taxonomy (us-gaap, dei, ifrs-full).
        """
        padded = str(cik).zfill(10)
        url = f"https://data.sec.gov/api/xbrl/companyfacts/CIK{padded}.json"
        return cls._execute_sec_get(url)

    @classmethod
    def detect_amendments_and_restatements(cls, submissions: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Scans filings list for 10-K/A and 10-Q/A amendments to detect restated periods.
        """
        filings = submissions.get("filings", {}).get("recent", {})
        if not filings:
            return []

        forms = filings.get("form", [])
        accessions = filings.get("accessionNumber", [])
        filing_dates = filings.get("filingDate", [])
        report_dates = filings.get("reportDate", [])
        items = filings.get("items", [])

        amendments = []
        for i, form in enumerate(forms):
            if form in ["10-K/A", "10-Q/A", "NT 10-K", "NT 10-Q"]:
                amendments.append({
                    "form": form,
                    "accession_number": accessions[i] if i < len(accessions) else None,
                    "filing_date": filing_dates[i] if i < len(filing_dates) else None,
                    "report_date": report_dates[i] if i < len(report_dates) else None,
                    "is_restatement": form.endswith("/A"),
                    "description": f"Amended disclosure ({form}) filed with SEC on {filing_dates[i] if i < len(filing_dates) else 'N/A'}"
                })
        return amendments

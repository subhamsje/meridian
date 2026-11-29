"""
MERIDIAN SEC EDGAR Continuous Surveillance Daemon (apps/api/sec_surveillance_daemon.py)

Capabilities:
1. Scheduled background polling service (APScheduler / daemon loop) monitoring SEC EDGAR RSS & submissions.
2. Identifies all companies with active investigations or watchlists possessing a valid CIK or ticker.
3. Detects Form 8-K (Item 1.01, 2.02, 5.02) and Form 10-Q/10-K filings.
4. Computes SHA-256 fingerprint, persists MonitoringEvents, and initiates thesis invalidation pipeline.
5. Provides synchronous and asynchronous on-demand sweep triggers (`poll_all_now`).
"""

import os
import time
import hashlib
import logging
import threading
from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from database import SessionLocal
from models import Company, Investigation
from extended_models import CompanyWatchlist, MonitoringEvent, InstitutionalAlert
from sec_xbrl_provider import SECXBRLProvider
from continuous_monitoring_service import ContinuousMonitoringService

logger = logging.getLogger("meridian.sec_surveillance_daemon")

POLL_INTERVAL_SECONDS = int(os.getenv("POLL_INTERVAL_SECONDS", "3600"))

# Notable 8-K Items of Material Importance
MATERIAL_8K_ITEMS = {
    "1.01": "Entry into a Material Definitive Agreement",
    "1.02": "Termination of a Material Definitive Agreement",
    "2.02": "Results of Operations and Financial Condition",
    "2.05": "Costs Associated with Exit or Disposal Activities",
    "2.06": "Material Impairments",
    "4.01": "Changes in Registrant's Certifying Accountant",
    "5.02": "Departure of Directors or Certain Officers; Election of Directors",
    "7.01": "Regulation FD Disclosure",
    "8.01": "Other Events"
}


class SECSurveillanceDaemon:
    """
    Continuous regulatory daemon monitoring SEC EDGAR disclosures for institutional watchlists.
    """
    _instance: Optional["SECSurveillanceDaemon"] = None
    _thread: Optional[threading.Thread] = None
    _stop_event: threading.Event = threading.Event()
    _is_running: bool = False
    _last_run_timestamp: Optional[datetime] = None

    def __init__(self, poll_interval: int = POLL_INTERVAL_SECONDS):
        self.poll_interval = poll_interval
        self.provider = SECXBRLProvider()

    @classmethod
    def get_instance(cls) -> "SECSurveillanceDaemon":
        if cls._instance is None:
            cls._instance = cls()
        return cls._instance

    def start(self):
        """Starts background monitoring thread if not already running."""
        if self._is_running:
            return
        self._stop_event.clear()
        self._thread = threading.Thread(target=self._run_loop, daemon=True, name="SECSurveillanceDaemonThread")
        self._is_running = True
        self._thread.start()
        logger.info(f"SECSurveillanceDaemon started with poll interval {self.poll_interval}s")

    def stop(self):
        """Stops background monitoring thread."""
        if not self._is_running:
            return
        self._stop_event.set()
        if self._thread:
            self._thread.join(timeout=5.0)
        self._is_running = False
        logger.info("SECSurveillanceDaemon stopped")

    def _run_loop(self):
        while not self._stop_event.is_set():
            try:
                self.poll_all_now()
            except Exception as e:
                logger.error(f"Error in SECSurveillanceDaemon run loop: {e}")
            
            # Wait for poll_interval seconds or until stop signal
            self._stop_event.wait(timeout=self.poll_interval)

    def get_monitored_companies(self, db: Session) -> List[Company]:
        """
        Retrieves all companies actively enrolled in surveillance or associated with investigations.
        """
        # Companies in watchlist
        watched_comp_ids = [w.company_id for w in db.query(CompanyWatchlist).filter(CompanyWatchlist.is_active == True).all()]
        
        # Companies with investigations
        inv_comp_ids = [inv.company_id for inv in db.query(Investigation).filter(Investigation.company_id.isnot(None)).all()]
        
        all_ids = set(watched_comp_ids + inv_comp_ids)
        if not all_ids:
            # Fallback to all companies with a valid ticker
            return db.query(Company).filter(Company.ticker.isnot(None)).all()

        return db.query(Company).filter(Company.id.in_(all_ids), Company.ticker.isnot(None)).all()

    def poll_all_now(self) -> Dict[str, Any]:
        """
        Executes an immediate regulatory surveillance sweep across all watchlisted entities.
        """
        db: Session = SessionLocal()
        total_companies = 0
        total_events = 0
        details = []

        try:
            companies = self.get_monitored_companies(db)
            total_companies = len(companies)
            self._last_run_timestamp = datetime.utcnow()

            for company in companies:
                try:
                    events = self.poll_company_filings(company=company, db=db)
                    total_events += len(events)
                    details.append({
                        "ticker": company.ticker,
                        "company_name": company.name,
                        "new_events_count": len(events)
                    })
                except Exception as ex:
                    logger.warning(f"Error polling company {company.ticker}: {ex}")
                    details.append({
                        "ticker": company.ticker,
                        "company_name": company.name,
                        "error": str(ex)
                    })

            return {
                "status": "success",
                "swept_at": datetime.utcnow().isoformat(),
                "companies_monitored": total_companies,
                "events_ingested": total_events,
                "summary": details
            }
        finally:
            db.close()

    def poll_company_filings(
        self,
        company: Company,
        db: Session,
        feed_override: Optional[Dict[str, Any]] = None
    ) -> List[MonitoringEvent]:
        """
        Polls SEC EDGAR submissions API for the target ticker/CIK.
        Supports feed_override for mocking in automated unit tests.
        """
        new_events: List[MonitoringEvent] = []
        if not company.ticker:
            return new_events

        try:
            if feed_override:
                submissions = feed_override
                cik = feed_override.get("cik", "0001045810")
            else:
                cik = self.provider.resolve_cik(company.ticker)
                if not cik:
                    return new_events
                submissions = self.provider.get_company_submissions(cik)

            recent_filings = submissions.get("filings", {}).get("recent", {})
            forms = recent_filings.get("form", [])
            dates = recent_filings.get("filingDate", [])
            accessions = recent_filings.get("accessionNumber", [])
            primary_docs = recent_filings.get("primaryDocument", [])
            items_list = recent_filings.get("items", [])
            descriptions = recent_filings.get("primaryDocDescription", [])

            limit = min(10, len(forms))
            for i in range(limit):
                form = forms[i]
                # Filter for Form 8-K, 10-Q, 10-K, or amended versions
                is_8k = form.startswith("8-K")
                is_10q = form.startswith("10-Q")
                is_10k = form.startswith("10-K")

                if not (is_8k or is_10q or is_10k):
                    continue

                f_date = dates[i] if i < len(dates) else datetime.utcnow().strftime("%Y-%m-%d")
                acc = accessions[i] if i < len(accessions) else ""
                doc = primary_docs[i] if i < len(primary_docs) else ""
                item_code = items_list[i] if i < len(items_list) else ""
                desc = descriptions[i] if i < len(descriptions) else ""

                item_label = MATERIAL_8K_ITEMS.get(item_code, item_code)
                if is_8k and item_label:
                    headline = f"SEC Form 8-K [{item_code} - {item_label}] Filed for {company.name} ({f_date})"
                else:
                    headline = f"SEC Form {form} Filed for {company.name} ({f_date})"

                acc_clean = acc.replace("-", "")
                source_url = f"https://www.sec.gov/Archives/edgar/data/{cik.lstrip('0')}/{acc_clean}/{doc}"

                payload = {
                    "accession": acc,
                    "filingDate": f_date,
                    "form": form,
                    "item": item_code,
                    "item_description": item_label,
                    "primaryDocument": doc,
                    "description": desc
                }

                # Ingest event with cryptographic hash deduplication and automatic invalidation check
                ev = ContinuousMonitoringService.ingest_monitoring_event(
                    company_id=company.id,
                    event_type="sec_filing",
                    filing_type=form,
                    headline=headline,
                    source_url=source_url,
                    raw_payload=payload,
                    db=db
                )
                new_events.append(ev)

        except Exception as e:
            logger.warning(f"Error polling SEC EDGAR filings for {company.ticker}: {e}")

        return new_events

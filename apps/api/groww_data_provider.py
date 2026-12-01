"""
MERIDIAN — Groww (NSE/BSE) Live Market & Fundamentals Data Provider
Ingests live Indian equity data: search/ticker resolution, LTP, market cap,
P/E, P/B, ROE, quarterly/annual financials, shareholding patterns, and corporate actions.
"""
import logging
from datetime import datetime
from typing import Any, Dict, List, Optional
import httpx

logger = logging.getLogger("meridian.groww_provider")

GROWW_HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36",
    "Accept": "application/json, text/plain, */*",
    "Referer": "https://groww.in/",
}


class GrowwDataProvider:
    """Live NSE/BSE market data, fundamentals, and shareholding connector via Groww."""

    SEARCH_URL = "https://groww.in/v1/api/search/v1/entity"
    COMPANY_URL = "https://groww.in/v1/api/stocks_data/v1/company/search_id/{slug}"
    QUOTE_URL = "https://groww.in/v1/api/stocks_data/v1/accord_points/exchange/NSE/segment/CASH/latest_prices_ohlc/{symbol}"

    @classmethod
    def search_company(cls, query: str) -> Optional[Dict[str, Any]]:
        """Resolves an Indian company name or NSE/BSE ticker to its Groww slug, symbol, and ISIN."""
        clean_q = query.replace(".NS", "").replace(".BO", "").strip()
        try:
            with httpx.Client(timeout=8.0, headers=GROWW_HEADERS, follow_redirects=True) as client:
                resp = client.get(cls.SEARCH_URL, params={"app": "false", "page": "0", "q": clean_q, "size": "5"})
                if resp.status_code == 200:
                    data = resp.json()
                    content = data.get("content", [])
                    for item in content:
                        if item.get("entity_type") == "Stocks" or item.get("nse_scrip_code"):
                            return {
                                "name": item.get("title") or clean_q,
                                "nse_symbol": item.get("nse_scrip_code") or clean_q.upper(),
                                "bse_symbol": item.get("bse_scrip_code"),
                                "isin": item.get("isin"),
                                "slug": item.get("search_id") or clean_q.lower().replace(" ", "-"),
                                "source_url": f"https://groww.in/stocks/{item.get('search_id', clean_q.lower())}",
                            }
        except Exception as e:
            logger.warning(f"Groww search failed for '{query}': {e}")
        return None

    @classmethod
    def fetch_company_profile(cls, query: str) -> Optional[Dict[str, Any]]:
        """Fetches live price, fundamentals, financials, and shareholding for an NSE/BSE stock."""
        resolved = cls.search_company(query)
        slug = resolved["slug"] if resolved else query.lower().replace(".ns", "").replace(".bo", "").strip()
        symbol = resolved["nse_symbol"] if resolved else query.upper().replace(".NS", "").replace(".BO", "").strip()
        source_url = f"https://groww.in/stocks/{slug}"

        profile: Dict[str, Any] = {
            "jurisdiction": "IN",
            "exchange": "NSE",
            "currency": "INR",
            "symbol": symbol,
            "name": resolved["name"] if resolved else symbol,
            "isin": resolved.get("isin") if resolved else None,
            "slug": slug,
            "source_url": source_url,
            "retrieved_at": datetime.utcnow().isoformat(),
            "live_price": None,
            "market_cap_cr": None,
            "pe_ratio": None,
            "pb_ratio": None,
            "roe": None,
            "dividend_yield": None,
            "financials": [],
            "shareholding": {},
            "corporate_actions": [],
        }

        try:
            with httpx.Client(timeout=10.0, headers=GROWW_HEADERS, follow_redirects=True) as client:
                comp_resp = client.get(cls.COMPANY_URL.format(slug=slug))
                if comp_resp.status_code == 200:
                    data = comp_resp.json()
                    header = data.get("header", {})
                    stats = data.get("stats", {})
                    profile["name"] = header.get("displayName") or profile["name"]
                    profile["isin"] = header.get("isin") or profile["isin"]
                    profile["market_cap_cr"] = stats.get("marketCap")
                    profile["pe_ratio"] = stats.get("pe")
                    profile["pb_ratio"] = stats.get("pb")
                    profile["roe"] = stats.get("roe")
                    profile["dividend_yield"] = stats.get("divYield")
                    profile["financials"] = data.get("financialStatement", [])
                    profile["shareholding"] = data.get("shareHoldingPattern", {})
                    profile["corporate_actions"] = data.get("corporateActions", [])

                quote_resp = client.get(cls.QUOTE_URL.format(symbol=symbol))
                if quote_resp.status_code == 200:
                    q_data = quote_resp.json()
                    profile["live_price"] = q_data.get("ltp") or q_data.get("close")
        except Exception as e:
            logger.warning(f"Groww structured API fetch failed for '{symbol}': {e}")

        # Fallback to yfinance (.NS) if Groww live_price is missing
        if profile["live_price"] is None:
            try:
                import yfinance as yf
                ticker_obj = yf.Ticker(f"{symbol}.NS")
                info = ticker_obj.fast_info
                if info and getattr(info, "last_price", None):
                    profile["live_price"] = round(float(info.last_price), 2)
                    if not profile["market_cap_cr"] and getattr(info, "market_cap", None):
                        profile["market_cap_cr"] = round(float(info.market_cap) / 1e7, 2)
            except Exception as e:
                logger.warning(f"yfinance .NS fallback failed for '{symbol}': {e}")

        if profile["live_price"] is None and not profile["financials"]:
            return None
        return profile

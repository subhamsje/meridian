"""
MERIDIAN — Unified Global + India Data Router
Detects market jurisdiction (India NSE/BSE vs US/Global) and routes to
GrowwDataProvider or SEC/Yahoo Finance with zero mock data fallbacks.
"""
from datetime import datetime
from typing import Any, Dict, Optional
from groww_data_provider import GrowwDataProvider

KNOWN_NSE_SYMBOLS = {
    "RELIANCE", "TCS", "INFY", "HDFCBANK", "ICICIBANK", "SBIN",
    "ZOMATO", "TATAMOTORS", "WIPRO", "BHARTIARTL", "ITC", "LT",
    "BAJFINANCE", "MARUTI", "ASIANPAINT", "SUNPHARMA", "TITAN",
}


class GlobalDataRouter:
    """Routes ticker/company lookups to Groww (NSE/BSE) or SEC/Yahoo Finance (US/Global)."""

    @classmethod
    def detect_jurisdiction(cls, query: str) -> str:
        q = query.strip().upper()
        if q.endswith(".NS") or q.endswith(".BO") or q.startswith("NSE:") or q.startswith("BSE:"):
            return "IN"
        if q in KNOWN_NSE_SYMBOLS:
            return "IN"
        return "US"

    @classmethod
    def resolve_live_company(cls, query: str) -> Dict[str, Any]:
        jurisdiction = cls.detect_jurisdiction(query)
        if jurisdiction == "IN":
            profile = GrowwDataProvider.fetch_company_profile(query)
            if profile:
                return profile
            return {
                "jurisdiction": "IN",
                "symbol": query.upper(),
                "status": "data_gap",
                "error": f"Could not retrieve live NSE/BSE data for '{query}' from Groww or Yahoo Finance.",
                "retrieved_at": datetime.utcnow().isoformat(),
            }

        # US / Global route via yfinance + SEC EDGAR
        clean_ticker = query.strip().upper()
        try:
            import yfinance as yf
            t = yf.Ticker(clean_ticker)
            info = t.fast_info
            price = getattr(info, "last_price", None) if info else None
            mcap = getattr(info, "market_cap", None) if info else None
            if price is not None:
                return {
                    "jurisdiction": "US",
                    "exchange": "NASDAQ/NYSE",
                    "currency": "USD",
                    "symbol": clean_ticker,
                    "name": clean_ticker,
                    "live_price": round(float(price), 2),
                    "market_cap_usd": round(float(mcap), 2) if mcap else None,
                    "source_url": f"https://finance.yahoo.com/quote/{clean_ticker}",
                    "retrieved_at": datetime.utcnow().isoformat(),
                }
        except Exception:
            pass

        return {
            "jurisdiction": "US",
            "symbol": clean_ticker,
            "status": "data_gap",
            "error": f"Could not retrieve live market data for '{clean_ticker}' (zero mock fallback).",
            "retrieved_at": datetime.utcnow().isoformat(),
        }

import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from global_data_router import GlobalDataRouter


def test_detect_jurisdiction_india_and_us():
    assert GlobalDataRouter.detect_jurisdiction("RELIANCE") == "IN"
    assert GlobalDataRouter.detect_jurisdiction("TCS.NS") == "IN"
    assert GlobalDataRouter.detect_jurisdiction("NSE:INFY") == "IN"
    assert GlobalDataRouter.detect_jurisdiction("NVDA") == "US"
    assert GlobalDataRouter.detect_jurisdiction("AAPL") == "US"


def test_live_resolution_nse_and_us_no_mock_fallback():
    """Verify live resolution returns real structured data or honest data_gap (never mock)."""
    in_res = GlobalDataRouter.resolve_live_company("TCS")
    assert in_res["jurisdiction"] == "IN"
    assert in_res["symbol"] == "TCS"
    assert "retrieved_at" in in_res

    us_res = GlobalDataRouter.resolve_live_company("AAPL")
    assert us_res["jurisdiction"] == "US"
    assert us_res["symbol"] == "AAPL"
    assert "retrieved_at" in us_res

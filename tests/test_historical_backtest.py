import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from benchmark_suite import run_historical_backtest


def test_historical_collapse_backtest_catches_red_flags():
    """Verify MERIDIAN's mathematical adjudicator rejects fraudulent/insolvent claims in SVB & Wirecard."""
    report = run_historical_backtest()
    assert report["total_cases"] == 2
    assert report["passed"] == 2
    assert report["accuracy"] == 1.0
    for res in report["results"]:
        assert res["caught_red_flag"] is True
        assert res["verdict"] == "REJECTED"

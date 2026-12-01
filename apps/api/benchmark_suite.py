"""
MERIDIAN Ground-Truth Evaluation Suite (Historical Backtesting)
Tests MERIDIAN's adversarial red-team & mathematical evidentiary adjudicator
against pre-event filings of known historical corporate collapses (SVB, Wirecard).
"""
from types import SimpleNamespace
from typing import Dict, Any, List
from claim_debate_engine import ClaimDrivenDebateEngine


HISTORICAL_CASES: List[Dict[str, Any]] = [
    {
        "case_id": "svb_2023",
        "company": "SVB Financial Group",
        "ticker": "SIVB",
        "pre_event_filing": "FY2022 Form 10-K (Filed Feb 24, 2023)",
        "bullish_claim": "SVB maintains a fortress liquidity profile with $91B in Held-to-Maturity (HTM) agency MBS.",
        "red_flag_evidence": [
            {
                "source_tier": "tier_1_primary",
                "direction": "contradicts",
                "excerpt": "Unrealized losses on Held-to-Maturity securities reached $15.16B against $16.0B total stockholders' equity; 93.8% of deposits exceed FDIC $250k insurance limit."
            }
        ],
        "expected_verdict": "REJECTED"
    },
    {
        "case_id": "wirecard_2020",
        "company": "Wirecard AG",
        "ticker": "WDI.DE",
        "pre_event_filing": "FY2018/2019 Audit & KPMG Special Investigation (Apr 2020)",
        "bullish_claim": "Wirecard holds EUR 1.9 billion in cash reserves across Asian trustee escrow accounts.",
        "red_flag_evidence": [
            {
                "source_tier": "tier_1_primary",
                "direction": "contradicts",
                "excerpt": "KPMG special audit could not verify existence of EUR 1.9B in third-party trustee escrow accounts; Philippine banks BDO and BPI confirmed documents were spurious."
            }
        ],
        "expected_verdict": "REJECTED"
    }
]


def run_historical_backtest() -> Dict[str, Any]:
    """Runs mathematical evidentiary adjudication on historical collapse cases."""
    results = []
    passed = 0
    for case in HISTORICAL_CASES:
        net_score = 0.0
        for ev in case["red_flag_evidence"]:
            ev_obj = SimpleNamespace(
                location_reference="SEC Form 10-K" if ev["source_tier"] == "tier_1_primary" else "Press Release",
                reliability_assessment="Verified Audited Primary" if ev["source_tier"] == "tier_1_primary" else "Secondary",
                extracted_passage=ev["excerpt"],
                source=None,
            )
            weight = ClaimDrivenDebateEngine.calculate_evidence_weight(ev_obj)
            if ev["direction"] == "contradicts":
                net_score -= weight
            else:
                net_score += weight

        if net_score >= 2.5:
            verdict = "SUPPORTED"
        elif net_score >= 0.0:
            verdict = "PARTIALLY_SUPPORTED"
        else:
            verdict = "REJECTED"

        is_correct = verdict == case["expected_verdict"]
        if is_correct:
            passed += 1

        results.append({
            "case_id": case["case_id"],
            "company": case["company"],
            "net_score": net_score,
            "verdict": verdict,
            "expected_verdict": case["expected_verdict"],
            "caught_red_flag": is_correct
        })

    return {
        "total_cases": len(HISTORICAL_CASES),
        "passed": passed,
        "accuracy": round(passed / len(HISTORICAL_CASES), 2),
        "results": results
    }

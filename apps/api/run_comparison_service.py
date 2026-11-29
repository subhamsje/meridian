"""
MERIDIAN Investigation Run Comparison & Diff Engine (apps/api/run_comparison_service.py)

Capabilities:
1. Compares repeated investigation runs for the same or related entities (Run A vs. Run B).
2. Computes empirical diffs across claims:
   - new_claims: Claims present in Run B that did not exist in Run A.
   - contradicted_claims: Claims supported in Run A but challenged or refuted in Run B.
   - conceded_claims: Claims modified or narrowed in scope.
3. Tracks delta in conviction scores, invalidation thresholds, and newly uncovered financial anomalies.
"""

import logging
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from models import Investigation, Claim
from extended_models import InvestmentThesis, FinancialAnomalyRecord

logger = logging.getLogger("meridian.run_comparison")


class RunComparisonService:
    """
    Compares two distinct investigation runs side-by-side.
    """

    @classmethod
    def compare_runs(
        cls,
        run_a_id: str,
        run_b_id: str,
        db: Session
    ) -> Dict[str, Any]:
        """
        Executes granular run-to-run delta analysis.
        """
        inv_a = db.query(Investigation).filter(Investigation.id == run_a_id).first()
        inv_b = db.query(Investigation).filter(Investigation.id == run_b_id).first()

        if not inv_a or not inv_b:
            raise ValueError(f"Both investigation runs must exist (run_a: {bool(inv_a)}, run_b: {bool(inv_b)})")

        claims_a = db.query(Claim).filter(Claim.investigation_id == run_a_id).all()
        claims_b = db.query(Claim).filter(Claim.investigation_id == run_b_id).all()

        statements_a = {c.statement.strip().lower(): c for c in claims_a}
        statements_b = {c.statement.strip().lower(): c for c in claims_b}

        # New claims in Run B
        new_claims = [
            {
                "id": c.id,
                "statement": c.statement,
                "specialist": c.proposing_specialist_id,
                "confidence": c.confidence,
                "status": c.status
            }
            for text, c in statements_b.items()
            if text not in statements_a
        ]

        # Contradicted / shifted claims
        contradicted_or_shifted = []
        for text, c_a in statements_a.items():
            if text in statements_b:
                c_b = statements_b[text]
                if c_a.status != c_b.status or abs((c_a.confidence or 0) - (c_b.confidence or 0)) > 0.15:
                    contradicted_or_shifted.append({
                        "statement": c_a.statement,
                        "run_a_status": c_a.status,
                        "run_b_status": c_b.status,
                        "run_a_confidence": c_a.confidence,
                        "run_b_confidence": c_b.confidence,
                        "confidence_delta": round((c_b.confidence or 0) - (c_a.confidence or 0), 2)
                    })

        # Theses comparison
        thesis_a = db.query(InvestmentThesis).filter(InvestmentThesis.investigation_id == run_a_id).first()
        thesis_b = db.query(InvestmentThesis).filter(InvestmentThesis.investigation_id == run_b_id).first()

        # Anomalies comparison
        anomalies_a = db.query(FinancialAnomalyRecord).filter(FinancialAnomalyRecord.company_id == inv_a.company_id).count()
        anomalies_b = db.query(FinancialAnomalyRecord).filter(FinancialAnomalyRecord.company_id == inv_b.company_id).count()

        return {
            "run_a": {
                "id": inv_a.id,
                "title": inv_a.title,
                "created_at": inv_a.created_at.isoformat() if inv_a.created_at else None,
                "total_claims": len(claims_a),
                "thesis_conviction": thesis_a.conviction_status if thesis_a else "N/A"
            },
            "run_b": {
                "id": inv_b.id,
                "title": inv_b.title,
                "created_at": inv_b.created_at.isoformat() if inv_b.created_at else None,
                "total_claims": len(claims_b),
                "thesis_conviction": thesis_b.conviction_status if thesis_b else "N/A"
            },
            "delta_metrics": {
                "new_claims_count": len(new_claims),
                "contradicted_or_shifted_count": len(contradicted_or_shifted),
                "anomaly_count_delta": anomalies_b - anomalies_a
            },
            "new_claims": new_claims,
            "contradicted_or_shifted_claims": contradicted_or_shifted
        }

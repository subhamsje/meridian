"""
MERIDIAN Institutional Memory & Longitudinal Learning Service (apps/api/institutional_memory_service.py)

Capabilities:
1. Long-term institutional memory across repeated investigations of the same company or sector.
2. Cross-Run Grounding: Distinguishes Established Historical Facts vs. Newly Discovered Evidence vs. Invalidated Prior Assumptions.
3. Historical Accuracy Tracking: Compares past DCF/guidance forecasts against subsequent audited disclosures.
4. Source Reliability Calibration: Tracks publications and analysts with frequent contradictions or unverified rumors.
"""

import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from models import Company, Investigation, Claim, EvidenceItem
from extended_models import (
    InstitutionalMemoryRecord, ManagementStatement,
    InvestmentThesis, InvestmentThesisVersion
)

logger = logging.getLogger("meridian.institutional_memory")


class InstitutionalMemoryService:
    """
    Manages cumulative cross-run knowledge and calibration tracking across past investigations.
    """

    @classmethod
    def record_memory_fact(
        cls,
        company_id: str,
        record_type: str,
        entity_key: str,
        summary: str,
        prior_value: Optional[str] = None,
        realized_value: Optional[str] = None,
        accuracy_score: Optional[float] = None,
        supporting_citations: Optional[List[str]] = None,
        investigation_id: Optional[str] = None,
        db: Optional[Session] = None
    ) -> InstitutionalMemoryRecord:
        """
        Stores an empirical memory record.
        """
        rec = InstitutionalMemoryRecord(
            company_id=company_id,
            investigation_id=investigation_id,
            record_type=record_type,
            entity_key=entity_key,
            summary=summary,
            prior_value=prior_value,
            realized_value=realized_value,
            accuracy_score=accuracy_score,
            supporting_citations=supporting_citations or []
        )
        db.add(rec)
        db.commit()
        db.refresh(rec)
        return rec

    @classmethod
    def get_company_institutional_memory(
        cls,
        company_id: str,
        db: Session
    ) -> Dict[str, Any]:
        """
        Retrieves institutional dossier for an entity being investigated again.
        Groups facts into:
        - established_facts
        - past_projections
        - invalidated_assumptions
        - management_guidance_track_record
        """
        records = db.query(InstitutionalMemoryRecord).filter(
            InstitutionalMemoryRecord.company_id == company_id
        ).all()

        established_facts = []
        past_projections = []
        invalidated_assumptions = []

        for r in records:
            item = {
                "id": r.id,
                "key": r.entity_key,
                "summary": r.summary,
                "prior_value": r.prior_value,
                "realized_value": r.realized_value,
                "accuracy_score": r.accuracy_score,
                "citations": r.supporting_citations or []
            }
            if r.record_type == "established_fact":
                established_facts.append(item)
            elif r.record_type == "past_projection":
                past_projections.append(item)
            elif r.record_type == "invalidated_assumption":
                invalidated_assumptions.append(item)

        # Retrieve management credibility records
        statements = db.query(ManagementStatement).filter(
            ManagementStatement.company_id == company_id
        ).all()

        total_statements = len(statements)
        achieved = sum(1 for s in statements if s.outcome_status in ["achieved", "met"])
        missed = sum(1 for s in statements if s.outcome_status in ["missed", "failed"])

        fulfillment_ratio = round(achieved / max(1, achieved + missed), 2) if (achieved + missed) > 0 else 1.0

        # Retrieve versioned thesis evolution
        thesis_versions = db.query(InvestmentThesisVersion).join(InvestmentThesis).filter(
            InvestmentThesis.company_id == company_id
        ).order_by(InvestmentThesisVersion.version_number.asc()).all()

        version_history = [
            {
                "version": tv.version_number,
                "conviction": tv.conviction_status,
                "invalidation_score": tv.invalidation_score,
                "change_reason": tv.change_reason,
                "created_at": tv.created_at.isoformat() if tv.created_at else None
            }
            for tv in thesis_versions
        ]

        return {
            "company_id": company_id,
            "total_historical_records": len(records),
            "established_facts": established_facts,
            "past_projections": past_projections,
            "invalidated_assumptions": invalidated_assumptions,
            "management_track_record": {
                "total_statements_audited": total_statements,
                "achieved_targets": achieved,
                "missed_targets": missed,
                "guidance_fulfillment_ratio": fulfillment_ratio
            },
            "thesis_evolution": version_history
        }

    @classmethod
    def synthesize_cross_run_context_for_prompt(
        cls,
        company_id: str,
        specialist_role: Optional[str] = None,
        db: Optional[Session] = None
    ) -> str:
        """
        Formats historical baseline knowledge for specialist agent prompt grounding.
        Provides role-specific longitudinal context (e.g. past concentration flags).
        """
        if not db:
            return "No prior institutional investigations on record for this entity."

        memory = cls.get_company_institutional_memory(company_id, db)
        if memory["total_historical_records"] == 0 and not memory["thesis_evolution"]:
            return "No prior institutional investigations on record for this entity."

        lines = [
            "### MERIDIAN INSTITUTIONAL MEMORY & HISTORICAL RECORD",
            f"- Cumulative Prior Audits: {memory['total_historical_records']} records",
            f"- Management Guidance Fulfillment Ratio: {memory['management_track_record']['guidance_fulfillment_ratio'] * 100}%"
        ]

        if specialist_role:
            lines.append(f"- Specialist Perspective ({specialist_role}): Ground inquiry against longitudinal trajectory from previous investigation runs.")

        if memory["established_facts"]:
            lines.append("\n**Established Historical Facts (Verified):**")
            for f in memory["established_facts"][:3]:
                lines.append(f"  • {f['summary']}")

        if memory["invalidated_assumptions"]:
            lines.append("\n**Prior Assumptions Disproven by Realized Disclosures:**")
            for ia in memory["invalidated_assumptions"][:3]:
                lines.append(f"  • {ia['summary']} (Prior: {ia['prior_value']}, Realized: {ia['realized_value']})")

        if memory["thesis_evolution"]:
            latest = memory["thesis_evolution"][-1]
            lines.append(f"\n**Latest Thesis Status**: Conviction is '{latest['conviction']}' (v{latest['version']}). Reason: {latest['change_reason']}")

        return "\n".join(lines)

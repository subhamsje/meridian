"""
MERIDIAN Thesis Invalidation Evaluator & Automated Versioning Engine (apps/api/thesis_invalidation_evaluator.py)

Capabilities:
1. Evaluates incoming MonitoringEvent records against active InvestmentTheses and their falsifiable triggers.
2. Detects trigger breaches (e.g. gross margin compression, customer churn, regulatory sanctions, guidance cuts).
3. Recalculates thesis conviction and invalidation scores.
4. Generates an immutable, versioned thesis update (InvestmentThesisVersion: thesis_v1 -> thesis_v2).
5. Persists EarlyWarningAlerts for portfolio managers and emits event notifications.
"""

import re
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from models import Company, Investigation, InvestigationEvent
from extended_models import (
    InvestmentThesis, InvestmentThesisVersion,
    MonitoringEvent, EarlyWarningAlert, InstitutionalAlert, CompanyWatchlist
)

logger = logging.getLogger("meridian.thesis_evaluator")

# Keyword patterns mapping event disclosures to specific thesis invalidation domains
TRIGGER_DOMAIN_PATTERNS = {
    "margin_compression": [r"margin\s+(?:drop|fall|contract|declined|compress)", r"cost\s+inflation", r"gross\s+margin\s+(?:below|lower)"],
    "customer_loss": [r"top\s+customer\s+(?:loss|churn|termination|reduce)", r"contract\s+(?:cancelled|terminated|not\s+renewed)"],
    "regulatory_sanctions": [r"export\s+(?:license|control|denied|restriction)", r"bis\s+entity\s+list", r"sec\s+investigation", r"doj\s+subpoena"],
    "guidance_reduction": [r"guidance\s+(?:cut|lowered|reduced|withdrawn)", r"revenue\s+miss", r"forecast\s+downgrade"],
    "capex_impairment": [r"goodwill\s+impairment", r"capex\s+(?:cut|delayed)", r"depreciation\s+acceleration"]
}


class ThesisInvalidationEvaluator:
    """
    Automated evaluation of observable real-world disclosures against falsifiable investment theses.
    """

    @classmethod
    def evaluate_event_against_theses(
        cls,
        event: MonitoringEvent,
        db: Session
    ) -> List[Dict[str, Any]]:
        """
        Scans active theses for the company and detects whether this event breaches any invalidation triggers.
        """
        theses = db.query(InvestmentThesis).filter(
            InvestmentThesis.company_id == event.company_id
        ).all()

        evaluations = []
        event_text = f"{event.headline} {str(event.raw_payload)}".lower()

        for thesis in theses:
            triggers = thesis.invalidation_triggers or []
            breached_triggers = []

            for trigger in triggers:
                t_desc = trigger.get("trigger", "").lower() if isinstance(trigger, dict) else str(trigger).lower()
                
                # Check for semantic matches between event disclosures and trigger text
                matched = False
                for domain, patterns in TRIGGER_DOMAIN_PATTERNS.items():
                    if any(re.search(pat, t_desc) for pat in patterns):
                        if any(re.search(pat, event_text) for pat in patterns):
                            matched = True
                            break

                # Also match exact keywords
                if not matched:
                    words = [w for w in re.findall(r'\b\w{4,}\b', t_desc) if w not in ["would", "below", "shall", "company"]]
                    matching_words = [w for w in words if w in event_text]
                    if len(matching_words) >= 2:
                        matched = True

                if matched:
                    breached_triggers.append(t_desc)
                    if isinstance(trigger, dict):
                        trigger["status"] = "breached"
                        trigger["breached_at"] = datetime.utcnow().isoformat()
                        trigger["breaching_event_id"] = event.id

            if breached_triggers:
                thesis.invalidation_triggers = list(triggers)
                from sqlalchemy.orm.attributes import flag_modified
                flag_modified(thesis, "invalidation_triggers")
                eval_res = cls._process_thesis_breach(thesis=thesis, event=event, breached_triggers=breached_triggers, db=db)
                evaluations.append(eval_res)

        event.processed = True
        db.commit()
        return evaluations

    @classmethod
    def _process_thesis_breach(
        cls,
        thesis: InvestmentThesis,
        event: MonitoringEvent,
        breached_triggers: List[str],
        db: Session
    ) -> Dict[str, Any]:
        """
        Applies thesis conviction degradation, registers EarlyWarningAlert, and records versioned thesis update.
        """
        # Calculate current version count
        current_version_count = db.query(InvestmentThesisVersion).filter(
            InvestmentThesisVersion.thesis_id == thesis.id
        ).count()
        next_version_num = current_version_count + 1

        # If v1 was not recorded yet, record initial v1 snapshot
        if current_version_count == 0:
            v1 = InvestmentThesisVersion(
                thesis_id=thesis.id,
                version_number=1,
                thesis_title=thesis.thesis_title,
                core_thesis=thesis.core_thesis,
                conviction_status=thesis.conviction_status,
                invalidation_score=thesis.invalidation_score or 0.15,
                key_assumptions=thesis.key_assumptions or [],
                invalidation_triggers=thesis.invalidation_triggers or [],
                change_reason="Initial baseline investment thesis formulation."
            )
            db.add(v1)
            db.flush()
            next_version_num = 2

        # Invalidate / weaken thesis
        old_conviction = thesis.conviction_status
        old_score = thesis.invalidation_score or 0.15

        new_score = min(0.95, old_score + 0.45)
        new_conviction = "invalidated" if new_score >= 0.70 else "weakened"

        thesis.conviction_status = new_conviction
        thesis.invalidation_score = new_score
        
        # Append contrary indicator
        contrary = thesis.contrary_indicators_detected or []
        contrary.append({
            "event_id": event.id,
            "headline": event.headline,
            "breached_triggers": breached_triggers,
            "timestamp": datetime.utcnow().isoformat()
        })
        thesis.contrary_indicators_detected = contrary
        thesis.updated_at = datetime.utcnow()

        # Create Versioned Thesis Record
        change_reason = (
            f"Falsifiable trigger breach detected via {event.event_type} ({event.filing_type or 'Filing'}): "
            f"'{event.headline}'. Breached conditions: {', '.join(breached_triggers)}."
        )

        thesis_v_next = InvestmentThesisVersion(
            thesis_id=thesis.id,
            version_number=next_version_num,
            thesis_title=f"{thesis.thesis_title} (v{next_version_num} - {new_conviction.title()})",
            core_thesis=thesis.core_thesis,
            conviction_status=new_conviction,
            invalidation_score=new_score,
            key_assumptions=thesis.key_assumptions or [],
            invalidation_triggers=thesis.invalidation_triggers or [],
            change_reason=change_reason,
            triggering_event_id=event.id
        )
        db.add(thesis_v_next)

        # Create EarlyWarningAlert / InstitutionalAlert if watchlist is available
        watchlist = db.query(CompanyWatchlist).filter(
            CompanyWatchlist.company_id == thesis.company_id
        ).first()

        alert = InstitutionalAlert(
            watchlist_id=watchlist.id if watchlist else "default-surveillance-watchlist",
            company_id=thesis.company_id,
            alert_title=f"THESIS BREACH: {thesis.thesis_title[:50]}",
            material_change_type="thesis_invalidation_breach",
            impact_assessment=f"Conviction downgraded from {old_conviction} to {new_conviction}. Invalidation score increased to {new_score:.2f}.",
            suggested_investigation_mandate="Initiate emergency forensic audit and review supply chain/customer concentration exposures.",
            evidence_source_url=event.source_url,
            is_dismissed=False
        )
        db.add(alert)

        # Emit immediate thesis.invalidation_breached event to SSE stream if investigation exists
        if thesis.investigation_id:
            try:
                seq_count = db.query(InvestigationEvent).filter(
                    InvestigationEvent.investigation_id == thesis.investigation_id
                ).count()
                sse_event = InvestigationEvent(
                    investigation_id=thesis.investigation_id,
                    sequence=seq_count + 1,
                    event_type="thesis.invalidation_breached",
                    payload={
                        "thesis_id": thesis.id,
                        "version": next_version_num,
                        "old_conviction": old_conviction,
                        "new_conviction": new_conviction,
                        "invalidation_score": new_score,
                        "breached_triggers": breached_triggers,
                        "event_id": event.id,
                        "headline": event.headline,
                        "source_url": event.source_url,
                        "timestamp": datetime.utcnow().isoformat()
                    }
                )
                db.add(sse_event)
            except Exception as e:
                logger.warning(f"Could not emit SSE thesis.invalidation_breached event: {e}")

        db.commit()

        return {
            "thesis_id": thesis.id,
            "version": next_version_num,
            "old_conviction": old_conviction,
            "new_conviction": new_conviction,
            "invalidation_score": new_score,
            "breached_triggers": breached_triggers,
            "change_reason": change_reason
        }

"""
MERIDIAN Temporal Knowledge Graph & Historical Playback Engine (apps/api/temporal_graph_engine.py)

Capabilities:
1. Time-aware relationship indexing across customers, suppliers, competitors, and affiliates.
2. Evaluates valid_from and valid_until boundaries for any queried historical timestamp or year.
3. Computes active network graph topology at target year (e.g. 2021 vs 2024 vs 2026).
4. Generates temporal diffs indicating relationship entrances, terminations, and status transitions.
"""

import re
import logging
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from models import Company
from extended_models import CorporateEntityRelationship

logger = logging.getLogger("meridian.temporal_graph")


class TemporalGraphEngine:
    """
    Manages historical timeline slicing and relationship transitions over multi-year horizons.
    """

    @classmethod
    def parse_year(cls, date_str: Optional[str]) -> Optional[int]:
        if not date_str:
            return None
        match = re.search(r'\b(19\d{2}|20\d{2})\b', date_str)
        return int(match.group(1)) if match else None

    @classmethod
    def get_temporal_graph_at_year(
        cls,
        company_id: str,
        target_year: int,
        db: Session
    ) -> Dict[str, Any]:
        """
        Filters relationships for a company that were active at `target_year`.
        Rule:
          - valid_from <= target_year (or unspecified)
          - valid_until is None OR valid_until >= target_year
        """
        all_rels = db.query(CorporateEntityRelationship).filter(
            CorporateEntityRelationship.source_entity_id == company_id
        ).all()

        active_at_target = []
        historical_inactive = []

        for rel in all_rels:
            from_year = cls.parse_year(rel.valid_from or rel.start_period)
            until_year = cls.parse_year(rel.valid_until or rel.end_period)

            # Check if active during target_year
            is_valid_start = from_year is None or from_year <= target_year
            is_valid_end = until_year is None or until_year >= target_year

            rel_dict = {
                "id": rel.id,
                "target_entity_name": rel.target_entity_name,
                "target_entity_ticker": rel.target_entity_ticker,
                "target_entity_category": rel.target_entity_category,
                "relationship_type": rel.relationship_type,
                "description": rel.description,
                "materiality": rel.materiality,
                "valid_from": rel.valid_from or rel.start_period,
                "valid_until": rel.valid_until or rel.end_period,
                "historical_status": rel.historical_status or "active"
            }

            if is_valid_start and is_valid_end:
                active_at_target.append(rel_dict)
            else:
                historical_inactive.append(rel_dict)

        company = db.query(Company).filter(Company.id == company_id).first()
        company_name = company.name if company else "Target Company"

        return {
            "company_id": company_id,
            "company_name": company_name,
            "target_year": target_year,
            "active_relationships_count": len(active_at_target),
            "relationships": active_at_target,
            "inactive_or_future_relationships": historical_inactive
        }

    @classmethod
    def get_relationship_timeline_diff(
        cls,
        company_id: str,
        start_year: int,
        end_year: int,
        db: Session
    ) -> Dict[str, Any]:
        """
        Computes network changes between two historical points in time:
        - Entered network (new partners/customers/suppliers)
        - Exited network (terminated contracts/sole-source breakups)
        """
        start_graph = cls.get_temporal_graph_at_year(company_id, start_year, db)
        end_graph = cls.get_temporal_graph_at_year(company_id, end_year, db)

        start_entities = {r["target_entity_name"]: r for r in start_graph["relationships"]}
        end_entities = {r["target_entity_name"]: r for r in end_graph["relationships"]}

        newly_entered = [
            r for name, r in end_entities.items()
            if name not in start_entities
        ]
        terminated_or_exited = [
            r for name, r in start_entities.items()
            if name not in end_entities
        ]
        persisted = [
            r for name, r in end_entities.items()
            if name in start_entities
        ]

        return {
            "company_id": company_id,
            "start_year": start_year,
            "end_year": end_year,
            "newly_entered": newly_entered,
            "terminated_or_exited": terminated_or_exited,
            "persisted": persisted,
            "churn_rate": round(len(terminated_or_exited) / max(1, len(start_entities)), 2)
        }

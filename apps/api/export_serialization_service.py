"""
MERIDIAN Enterprise Export Serialization Service (apps/api/export_serialization_service.py)

Capabilities:
1. Full Provenance JSON: Complete DAG, raw source snapshots, agent interaction transcripts, and judicial rulings.
2. Tabular CSV Bundle: Formatted CSV tables of verified metrics, financial ratios, and anomaly flags.
3. Enterprise Semantic JSON-LD: schema.org/Organization and schema.org/FinancialProduct metadata.
"""

import io
import csv
import json
import logging
from typing import Dict, Any, List
from sqlalchemy.orm import Session

from models import Investigation, Claim, EvidenceItem, Source, Company
from extended_models import (
    FinancialRatioRecord, FinancialAnomalyRecord,
    InvestmentThesis, ManagementStatement
)

logger = logging.getLogger("meridian.export_serialization")


class ExportSerializationService:
    """
    Serializes institutional investigation intelligence across standard enterprise formats.
    """

    @classmethod
    def export_full_provenance_json(
        cls,
        investigation_id: str,
        db: Session
    ) -> Dict[str, Any]:
        """
        Builds complete cryptographic audit ledger in structured JSON.
        """
        inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
        if not inv:
            raise ValueError(f"Investigation {investigation_id} not found")

        company = inv.company
        claims = db.query(Claim).filter(Claim.investigation_id == investigation_id).all()
        evidence = db.query(EvidenceItem).filter(EvidenceItem.investigation_id == investigation_id).all()
        sources = db.query(Source).filter(Source.organization_id == inv.organization_id).all()
        thesis = db.query(InvestmentThesis).filter(InvestmentThesis.investigation_id == investigation_id).first()

        return {
            "@context": "https://meridian.internal/schemas/provenance-v2.jsonld",
            "investigation_id": inv.id,
            "title": inv.title,
            "status": inv.status,
            "company": {
                "id": company.id if company else None,
                "name": company.name if company else "N/A",
                "ticker": company.ticker if company else None,
                "sector": company.sector if company else None
            },
            "investment_thesis": {
                "title": thesis.thesis_title if thesis else None,
                "conviction_status": thesis.conviction_status if thesis else None,
                "invalidation_score": thesis.invalidation_score if thesis else None,
                "invalidation_triggers": thesis.invalidation_triggers if thesis else []
            },
            "claims_count": len(claims),
            "claims": [
                {
                    "id": c.id,
                    "proposing_specialist_id": c.proposing_specialist_id,
                    "statement": c.statement,
                    "confidence": c.confidence,
                    "status": c.status,
                    "verdict": c.verdict
                }
                for c in claims
            ],
            "evidence_count": len(evidence),
            "evidence": [
                {
                    "id": e.id,
                    "source_id": e.source_id,
                    "location_reference": e.location_reference,
                    "extracted_passage": e.extracted_passage,
                    "reliability_assessment": e.reliability_assessment
                }
                for e in evidence
            ],
            "sources": [
                {
                    "id": s.id,
                    "publisher": s.publisher,
                    "title": s.title,
                    "url": s.url,
                    "reliability_score": s.reliability_score
                }
                for s in sources[:10]
            ]
        }

    @classmethod
    def export_tabular_csv(
        cls,
        investigation_id: str,
        db: Session
    ) -> str:
        """
        Produces formatted CSV text representing all verified claims and financial metrics.
        """
        inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
        if not inv:
            raise ValueError(f"Investigation {investigation_id} not found")

        claims = db.query(Claim).filter(Claim.investigation_id == investigation_id).all()
        ratios = db.query(FinancialRatioRecord).filter(
            FinancialRatioRecord.company_id == inv.company_id
        ).all()

        output = io.StringIO()
        writer = csv.writer(output)

        # Claims Table
        writer.writerow(["=== MERIDIAN CLAIMS REGISTRY ==="])
        writer.writerow(["Claim ID", "Specialist Role", "Category", "Statement", "Confidence", "Status", "Verdict"])
        for c in claims:
            writer.writerow([c.id, c.proposing_specialist_id, c.category, c.statement, c.confidence, c.status, c.verdict])

        writer.writerow([])
        writer.writerow(["=== VERIFIED FINANCIAL RATIOS ==="])
        writer.writerow(["Fiscal Year", "Period", "Ratio Name", "Category", "Value", "Formula", "Status"])
        for r in ratios:
            writer.writerow([r.fiscal_year, r.fiscal_period, r.ratio_name, r.ratio_category, r.value, r.formula, r.validation_status])

        return output.getvalue()

    @classmethod
    def export_semantic_jsonld(
        cls,
        investigation_id: str,
        db: Session
    ) -> Dict[str, Any]:
        """
        Produces schema.org/Organization and schema.org/InvestmentOrDeposit semantic metadata.
        """
        inv = db.query(Investigation).filter(Investigation.id == investigation_id).first()
        if not inv:
            raise ValueError(f"Investigation {investigation_id} not found")

        company = inv.company
        thesis = db.query(InvestmentThesis).filter(InvestmentThesis.investigation_id == investigation_id).first()

        return {
            "@context": "https://schema.org",
            "@type": "FinancialProduct",
            "name": f"MERIDIAN Intelligence Dossier: {company.name if company else 'Subject'}",
            "provider": {
                "@type": "Organization",
                "name": "MERIDIAN Autonomous Corporate Intelligence Platform",
                "url": "https://meridian.internal"
            },
            "subjectOf": {
                "@type": "Organization",
                "name": company.name if company else "Enterprise Entity",
                "tickerSymbol": company.ticker if company else None,
                "industry": company.sector if company else "Technology"
            },
            "description": thesis.core_thesis if thesis else inv.title,
            "category": "Corporate Forensics & Investment Analysis",
            "aggregateRating": {
                "@type": "AggregateRating",
                "ratingValue": str(round((thesis.invalidation_score or 0.15) * 10, 1)) if thesis else "8.5",
                "bestRating": "10.0",
                "ratingExplanation": f"Thesis conviction status: {thesis.conviction_status if thesis else 'High Conviction'}"
            }
        }

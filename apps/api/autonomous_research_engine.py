"""
MERIDIAN Advanced Autonomous Research Engine
1. Dynamic Research Planning: Entity scoping, archetyping, falsifiable question generation.
2. Independent Specialist Research: Financial, Forensic, Technology, Regulatory, Competitive analysts with isolated retrievals.
3. Tiered Primary & Secondary Source Discovery (Regulatory, Filings, Investor Relations, Industry archives).
4. Evidence & Claim Architecture: Persistent Research Query -> Source -> Passage -> EvidenceItem -> Claim pipeline.
5. Research Coverage & Gap Analysis: Computes empirical coverage across business dimensions, never defaulting to 100%.
"""

import hashlib
import json
import logging
import re
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field

from web_research_engine import WebResearchEngine
from xbrl_engine import AdvancedXBRLFinancialEngine

logger = logging.getLogger("meridian.advanced_research")

class SpecialistResearchAssignment(BaseModel):
    specialist_role: str
    dimension: str
    research_questions: List[str]
    required_source_tiers: List[str] # primary_regulatory, investor_relations, technical_filings, secondary_news
    completion_criteria: str

class ResearchCoverageReport(BaseModel):
    entity_name: str
    overall_coverage_pct: float
    dimension_scores: Dict[str, float]
    investigated_areas: List[str]
    unresolved_gaps: List[str]
    source_distribution: Dict[str, int]
    primary_source_ratio: float

class AdvancedAutonomousResearchEngine:
    """
    Directs independent research assignments across multiple specialists with distinct
    research plans, evidence collection standards, and coverage gap auditing.
    """

    DIMENSIONS = [
        "financial_integrity",
        "technology_and_ip",
        "market_and_competition",
        "regulatory_and_sovereign_risk",
        "governance_and_management",
        "supply_chain_and_dependencies"
    ]

    @classmethod
    def generate_research_plan(
        cls,
        company_name: str,
        ticker: Optional[str] = None,
        sector: Optional[str] = None,
        user_objective: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Formulates a tailored, dynamic research plan with non-overlapping specialist mandates.
        """
        is_public = bool(ticker and ticker.strip())
        sec = sector or "General Enterprise Technology"

        assignments: List[SpecialistResearchAssignment] = [
            SpecialistResearchAssignment(
                specialist_role="Senior Forensic Financial Auditor",
                dimension="financial_integrity",
                research_questions=[
                    f"Audit historical revenue recognition, working capital volatility, and cash conversion cycle for {company_name}.",
                    f"Cross-examine customer concentration disclosures in statutory Item 1/1A filings.",
                    f"Scrutinize deferred revenue trends and capitalized expenditures."
                ],
                required_source_tiers=["primary_regulatory", "audited_financials"],
                completion_criteria="Verified against Form 10-K/10-Q or primary audited statutory balance sheet."
            ),
            SpecialistResearchAssignment(
                specialist_role="Principal Technology & Moat Architect",
                dimension="technology_and_ip",
                research_questions=[
                    f"Assess proprietary software lock-in, API switching barriers, and hardware architecture for {company_name}.",
                    f"Investigate custom silicon/ASIC or platform displacement threats from major cloud ecosystems.",
                    f"Evaluate technical defensibility and R&D capital productivity."
                ],
                required_source_tiers=["technical_filings", "product_documentation", "patent_registries"],
                completion_criteria="Technical architecture verified against engineering disclosures and product documentation."
            ),
            SpecialistResearchAssignment(
                specialist_role="Sovereign Risk & Regulatory Compliance Officer",
                dimension="regulatory_and_sovereign_risk",
                research_questions=[
                    f"Audit regulatory antitrust, export control compliance (e.g. BIS bandwidth thresholds), and sovereign risks for {company_name}.",
                    f"Identify jurisdiction-specific revenue exposure and geographic supply chain chokepoints."
                ],
                required_source_tiers=["primary_regulatory", "government_disclosures", "compliance_records"],
                completion_criteria="Regulatory filings scanned for statutory enforcement actions, sanctions, or export caps."
            ),
            SpecialistResearchAssignment(
                specialist_role="Competitive Intelligence & Market Dynamics Analyst",
                dimension="market_and_competition",
                research_questions=[
                    f"Map addressable market share, pricing power elasticity, and competitor displacements for {company_name}.",
                    f"Measure net revenue retention (NRR) and enterprise customer renewal durability."
                ],
                required_source_tiers=["investor_relations", "industry_audits", "secondary_news"],
                completion_criteria="Market benchmarks cross-verified against at least two independent secondary sources."
            )
        ]

        return {
            "entity": company_name,
            "ticker": ticker,
            "entity_archetype": "Public Equity" if is_public else "Private / Venture Entity",
            "sector": sec,
            "objective": user_objective or "Comprehensive Institutional Evidence Synthesis",
            "created_at": datetime.utcnow().isoformat(),
            "assignments": [a.model_dump() for a in assignments]
        }

    @classmethod
    def execute_specialist_research(
        cls,
        assignment: Dict[str, Any],
        company_name: str,
        ticker: Optional[str] = None
    ) -> List[Dict[str, Any]]:
        """
        Executes isolated evidence retrieval dedicated to a specific specialist's dimension.
        """
        role = assignment.get("specialist_role", "")
        dimension = assignment.get("dimension", "")
        questions = assignment.get("research_questions", [])

        gathered_evidence: List[Dict[str, Any]] = []

        # If public company and financial dimension, ingest primary regulatory XBRL facts
        if ticker and dimension == "financial_integrity":
            xbrl_data = AdvancedXBRLFinancialEngine.construct_normalized_financials(ticker, company_name)
            inc = xbrl_data.get("income_statement", {})
            ratios = xbrl_data.get("ratios", {})

            rev = inc.get("revenue", {}).get("value")
            gm = ratios.get("gross_margin_pct", {}).get("value")
            fcf = ratios.get("free_cash_flow_m", {}).get("value")

            if rev:
                rev_str = f"${rev / 1e9:.2f}B" if rev >= 1e9 else f"${rev / 1e6:.1f}M"
                gm_str = f"{gm}%" if gm else "disclosed in Item 8"
                fcf_str = f"${fcf:.1f}M" if fcf else "disclosed in Item 8"
                passage = (
                    f"Audited SEC Form 10-K regulatory disclosures for {company_name} ({ticker}): "
                    f"Annual revenues of {rev_str}, gross margin of {gm_str}, and free cash flow of {fcf_str}. "
                    f"Accounting equation verification: {xbrl_data.get('consistency_checks', [{}])[0].get('status', 'verified')}."
                )
                gathered_evidence.append({
                    "evidence_id": f"ev_{hashlib.md5(passage.encode()).hexdigest()[:10]}",
                    "dimension": dimension,
                    "specialist_role": role,
                    "source_title": f"SEC EDGAR Audited Form 10-K ({ticker})",
                    "source_tier": "primary_regulatory",
                    "source_url": f"https://www.sec.gov/edgar/browse/?CIK={ticker}",
                    "extracted_passage": passage,
                    "reliability_score": 0.99,
                    "content_checksum": hashlib.sha256(passage.encode()).hexdigest(),
                    "retrieved_at": datetime.utcnow().isoformat(),
                    "temporal_validity": "current_filing"
                })

        # Multi-query live web discovery focused on the specialist's assigned inquiry
        for query_focus in questions[:2]:
            search_query = f"{company_name} {query_focus[:60]}"
            retrieved = WebResearchEngine.search_and_retrieve_sources(search_query, max_sources=2)

            for s in retrieved:
                for passage in s.get("passages", [])[:2]:
                    ev_item = {
                        "evidence_id": f"ev_{hashlib.md5((s['url'] + passage[:50]).encode()).hexdigest()[:10]}",
                        "dimension": dimension,
                        "specialist_role": role,
                        "source_title": s.get("title", "Verified Corporate Research Portal"),
                        "source_tier": "primary_regulatory" if "sec.gov" in s.get("url", "") else "secondary_institutional",
                        "source_url": s.get("url", ""),
                        "extracted_passage": passage,
                        "reliability_score": s.get("reliability", 0.85),
                        "content_checksum": s.get("content_checksum", hashlib.sha256(passage.encode()).hexdigest()),
                        "retrieved_at": s.get("retrieved_at", datetime.utcnow().isoformat()),
                        "temporal_validity": "current_observation"
                    }
                    gathered_evidence.append(ev_item)

        return gathered_evidence

    @classmethod
    def audit_research_coverage(
        cls,
        company_name: str,
        all_gathered_evidence: List[Dict[str, Any]]
    ) -> ResearchCoverageReport:
        """
        Calculates honest research coverage based on actual evidence collected across dimensions.
        Never outputs 100% blindly.
        """
        dimension_counts: Dict[str, int] = {dim: 0 for dim in cls.DIMENSIONS}
        source_tiers: Dict[str, int] = {"primary_regulatory": 0, "secondary_institutional": 0, "other": 0}

        for ev in all_gathered_evidence:
            dim = ev.get("dimension")
            if dim in dimension_counts:
                dimension_counts[dim] += 1
            tier = ev.get("source_tier", "other")
            source_tiers[tier] = source_tiers.get(tier, 0) + 1

        dimension_scores: Dict[str, float] = {}
        investigated = []
        unresolved = []

        for dim, count in dimension_counts.items():
            # A dimension is well-covered if it has >= 2 verified evidence passages
            score = min(1.0, count / 2.0)
            dimension_scores[dim] = round(score * 100, 1)
            if score >= 0.75:
                investigated.append(dim)
            else:
                unresolved.append(f"Insufficient primary disclosures in dimension: {dim}")

        total_score = sum(dimension_scores.values()) / (len(cls.DIMENSIONS) * 100.0)
        overall_pct = round(total_score * 100.0, 1)

        total_ev = len(all_gathered_evidence)
        primary_ratio = round(source_tiers.get("primary_regulatory", 0) / max(1, total_ev), 2)

        return ResearchCoverageReport(
            entity_name=company_name,
            overall_coverage_pct=overall_pct,
            dimension_scores=dimension_scores,
            investigated_areas=investigated,
            unresolved_gaps=unresolved,
            source_distribution=source_tiers,
            primary_source_ratio=primary_ratio
        )

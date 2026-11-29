"""
MERIDIAN Autonomous Research Gap Detector & Active Query Expander (apps/api/research_gap_detector.py)

Evaluates investigation evidence against the 12 Core Corporate Dimensions:
1. Business Model & Value Proposition
2. Segment Financials & Unit Economics
3. Customer Concentration & Churn
4. Competitive Moat & Pricing Power
5. Executive Guidance & Credibility
6. Regulatory, Litigation & Sanctions Risks
7. Supply Chain & Hardware/Software Dependencies
8. Debt Structure & Liquidity Headroom
9. Working Capital Volatility & Cash Conversion
10. Related-Party Transactions & Off-Balance-Sheet Commitments
11. Intellectual Property & Patents
12. Environmental, Sovereign & Geopolitical Factors

Capabilities:
- Computes empirical coverage score across dimensions.
- Detects unresolved knowledge gaps with specificity.
- Generates targeted secondary search/retrieval queries to close gaps before debate.
- When primary verification is impossible, generates an "Unresolved Knowledge Gap" declaration
  to prevent hallucination.
"""

import logging
from typing import Dict, Any, List, Optional
from pydantic import BaseModel

logger = logging.getLogger("meridian.gap_detector")

CORE_12_DIMENSIONS = [
    {
        "id": "business_model",
        "name": "Business Model & Value Proposition",
        "keywords": ["business model", "monetization", "revenue model", "value proposition", "pricing", "saas"]
    },
    {
        "id": "segment_financials",
        "name": "Segment Financials & Unit Economics",
        "keywords": ["segment", "operating margin", "unit economics", "gross margin", "geographic revenue"]
    },
    {
        "id": "customer_concentration",
        "name": "Customer Concentration & Churn",
        "keywords": ["customer concentration", "top customer", "churn", "10%", "contractor", "client concentration"]
    },
    {
        "id": "competitive_moat",
        "name": "Competitive Moat & Pricing Power",
        "keywords": ["moat", "competitors", "market share", "barriers to entry", "pricing power"]
    },
    {
        "id": "executive_guidance",
        "name": "Executive Guidance & Credibility",
        "keywords": ["guidance", "management statement", "forecast", "outlook", "credibility", "target"]
    },
    {
        "id": "regulatory_litigation",
        "name": "Regulatory, Litigation & Sanctions Risks",
        "keywords": ["litigation", "sec investigation", "sanctions", "compliance", "lawsuit", "export control"]
    },
    {
        "id": "supply_chain",
        "name": "Supply Chain & Hardware/Software Dependencies",
        "keywords": ["supply chain", "vendor", "foundry", "supplier", "chip dependency", "datacenter"]
    },
    {
        "id": "debt_structure",
        "name": "Debt Structure & Liquidity Headroom",
        "keywords": ["debt", "credit facility", "liquidity", "covenant", "maturity schedule", "bonds"]
    },
    {
        "id": "working_capital",
        "name": "Working Capital & Cash Conversion",
        "keywords": ["working capital", "cash conversion", "inventory days", "dso", "accounts receivable"]
    },
    {
        "id": "related_parties",
        "name": "Related-Party Transactions & Off-Balance-Sheet",
        "keywords": ["related party", "off-balance-sheet", "variable interest entity", "affiliate", "insider"]
    },
    {
        "id": "intellectual_property",
        "name": "Intellectual Property & Patents",
        "keywords": ["patent", "trademark", "proprietary algorithm", "trade secret", "r&d capitalization"]
    },
    {
        "id": "sovereign_geopolitical",
        "name": "Environmental, Sovereign & Geopolitical Factors",
        "keywords": ["geopolitical", "foreign revenue", "tariff", "currency risk", "sovereignty", "taiwan"]
    }
]


class DimensionEvaluation(BaseModel):
    dimension_id: str
    dimension_name: str
    coverage_score: float # 0.0 to 1.0
    evidence_count: int
    status: str # 'covered', 'partially_covered', 'critical_gap'
    identified_snippets: List[str]
    suggested_search_queries: List[str]


class ResearchGapReport(BaseModel):
    company_name: str
    overall_maturity_score: float # 0.0 to 1.0
    covered_dimensions_count: int
    unresolved_gaps_count: int
    dimensions: List[DimensionEvaluation]
    unresolved_gaps: List[str]
    active_expansion_queries: List[str]


class ResearchGapDetector:
    """
    Automated empirical gap detector across corporate dimensions.
    """

    @classmethod
    def evaluate_investigation_evidence(
        cls,
        company_name: str,
        evidence_passages: List[str],
        claims_statements: Optional[List[str]] = None
    ) -> ResearchGapReport:
        """
        Scans all collected passages and claims against the 12 corporate dimensions.
        """
        corpus = [p.lower() for p in evidence_passages]
        if claims_statements:
            corpus.extend([c.lower() for c in claims_statements])

        dimension_evals: List[DimensionEvaluation] = []
        unresolved_gaps: List[str] = []
        active_queries: List[str] = []

        total_score = 0.0

        for dim in CORE_12_DIMENSIONS:
            matched_snippets = []
            for text in corpus:
                for kw in dim["keywords"]:
                    if kw in text:
                        matched_snippets.append(text[:120])
                        break

            ev_count = len(matched_snippets)
            if ev_count >= 3:
                score = 1.0
                status = "covered"
            elif ev_count >= 1:
                score = 0.55
                status = "partially_covered"
            else:
                score = 0.0
                status = "critical_gap"

            total_score += score

            queries = []
            if status != "covered":
                queries.append(f"{company_name} {dim['keywords'][0]} primary disclosures 10-K")
                queries.append(f"{company_name} {dim['name']} SEC filing")
                active_queries.extend(queries)

                gap_desc = f"Missing comprehensive primary evidence regarding {dim['name']} for {company_name}."
                unresolved_gaps.append(gap_desc)

            dimension_evals.append(
                DimensionEvaluation(
                    dimension_id=dim["id"],
                    dimension_name=dim["name"],
                    coverage_score=score,
                    evidence_count=ev_count,
                    status=status,
                    identified_snippets=matched_snippets[:3],
                    suggested_search_queries=queries
                )
            )

        overall_maturity = round(total_score / len(CORE_12_DIMENSIONS), 3)
        covered_count = sum(1 for d in dimension_evals if d.status == "covered")
        unresolved_count = len(unresolved_gaps)

        return ResearchGapReport(
            company_name=company_name,
            overall_maturity_score=overall_maturity,
            covered_dimensions_count=covered_count,
            unresolved_gaps_count=unresolved_count,
            dimensions=dimension_evals,
            unresolved_gaps=unresolved_gaps,
            active_expansion_queries=active_queries[:8]
        )

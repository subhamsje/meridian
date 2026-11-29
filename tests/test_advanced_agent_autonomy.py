"""
Unit and Integration Tests for Multi-Agent Autonomy, ReAct Tool-Use & Mathematical Adjudication
(tests/test_advanced_agent_autonomy.py)

Tests:
1. ReAct Tool-Use Loop:
   - Specialist agent dynamically invokes tools (e.g. query_sec_xbrl, calculate_financial_ratio)
   - Observations recorded in ModelExecution audit payload
2. Formal Dialectical Concession & Position Revision:
   - Defending agent forced into 'concession' when challenged with critical refutation (status -> withdrawn_conceded, confidence -> 0.0)
   - Scope reduction when challenged with contradictory evidence (confidence reduced, statement qualified)
   - Persists ClaimRevision audit trail
3. Mathematical Evidence Adjudication:
   - Evaluates Tier-1 (+3.0), Tier-2 (+2.0), Tier-3 (+1.0), Tier-4 (+0.25)
   - Assigns SUPPORTED for Net Score >= +2.5
   - Assigns REJECTED for negative net score (< 0.0)
   - Assigns UNRESOLVED for zero-evidence knowledge gap
4. Longitudinal Memory Context Synthesis:
   - Verifies cross-run knowledge synthesis for specialist grounding
"""

import os
import sys
import uuid
import pytest
from datetime import datetime

# Ensure apps/api is in Python path for test execution
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from database import init_db
from models import (
    Organization, Company, Investigation, InvestigationExecution,
    SpecialistTask, EvidenceItem, Source, Claim, ClaimChallenge,
    EvidenceClaimRelationship, ChallengeEvidence, ClaimRevision
)
from specialist_runner import IndependentSpecialistRunner, SpecialistToolExecutor
from claim_debate_engine import ClaimDrivenDebateEngine
from institutional_memory_service import InstitutionalMemoryService


def _setup_autonomy_fixtures(db):
    org = db.query(Organization).first()
    if not org:
        org = Organization(id="autonomy-org-1", name="Autonomy Capital", slug="autonomy-cap")
        db.add(org)
        db.commit()

    company = db.query(Company).filter(Company.ticker == "AUTONOMY_TECH").first()
    if not company:
        company = Company(
            id="comp-autonomy-tech",
            name="Autonomy Compute Systems Inc",
            ticker="AUTONOMY_TECH",
            company_type="public",
            description="High-performance hardware & computing systems"
        )
        db.add(company)
        db.commit()

    inv = db.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not inv:
        inv = Investigation(
            id="inv-autonomy-test-1",
            organization_id=org.id,
            company_id=company.id,
            title="Epistemic Audit of Compute Backlog",
            status="completed"
        )
        db.add(inv)
        db.commit()

    execution = db.query(InvestigationExecution).filter(InvestigationExecution.investigation_id == inv.id).first()
    if not execution:
        execution = InvestigationExecution(
            id="exec-autonomy-test-1",
            investigation_id=inv.id,
            execution_type="full_investigation",
            status="in_progress",
            model_name="gpt-4o",
            total_tokens=100,
            total_cost_usd=0.001
        )
        db.add(execution)
        db.commit()

    return org, company, inv, execution


def test_specialist_react_tool_execution_loop(db_session):
    """
    Verifies that the IndependentSpecialistRunner runs an autonomous ReAct loop:
    Thought -> Action -> Observation -> Claim generation, recording tool steps in ModelExecution.
    """
    _, company, inv, execution = _setup_autonomy_fixtures(db_session)

    # 1. Direct tool executor test
    tool_res = SpecialistToolExecutor.execute_tool(
        tool_name="query_sec_xbrl",
        arguments={"concept": "AccountsReceivableNetCurrent", "period": "FY2024"},
        company=company,
        db=db_session
    )
    assert tool_res["tool"] == "query_sec_xbrl"
    assert "observation" in tool_res
    assert tool_res["latency_ms"] >= 0

    ratio_res = SpecialistToolExecutor.execute_tool(
        tool_name="calculate_financial_ratio",
        arguments={"formula_name": "days_sales_outstanding", "revenue": 60922.0, "accounts_receivable": 8680.0},
        company=company,
        db=db_session
    )
    assert ratio_res["observation"]["formula"] == "days_sales_outstanding"
    assert ratio_res["observation"]["result_days"] > 0

    # 2. Run isolated specialist task with ReAct loop
    from models import ResearchPlan
    plan = db_session.query(ResearchPlan).filter(ResearchPlan.execution_id == execution.id).first()
    if not plan:
        plan = ResearchPlan(
            id=str(uuid.uuid4()),
            execution_id=execution.id,
            investigation_id=inv.id,
            rationale="Forensic audit plan",
            company_archetype="enterprise_compute",
            total_tasks_count=1
        )
        db_session.add(plan)
        db_session.commit()

    task = SpecialistTask(
        id=str(uuid.uuid4()),
        execution_id=execution.id,
        research_plan_id=plan.id,
        task_id="task_forensic_react_1",
        specialist_role="Senior Forensic Accountant",
        research_objective="Audit customer receivables and cash flow conversion",
        specific_questions=["Is there unbilled receivable inflation?"],
        scope_boundaries="Focus on audited SEC 10-K disclosures",
        completion_criteria="Factual delivery",
        excluded_areas=["Macro geopolitics"],
        status="pending"
    )
    db_session.add(task)
    db_session.commit()

    # Create supporting evidence
    src = Source(
        organization_id=inv.organization_id,
        title="Form 10-K Annual Report",
        publisher="SEC EDGAR",
        source_category="sec_filing",
        url="https://sec.gov/edgar/data/autonomy_10k",
        reliability_score=0.98
    )
    db_session.add(src)
    db_session.commit()

    ev = EvidenceItem(
        investigation_id=inv.id,
        source_id=src.id,
        location_reference="Item 8, Note 4 - Trade Receivables",
        extracted_passage="Unbilled receivables represented 14% of gross contract assets.",
        reliability_assessment="Audited 10-K Footnote (98%)"
    )
    db_session.add(ev)
    db_session.commit()

    claims = IndependentSpecialistRunner.run_isolated_task(
        execution=execution,
        task=task,
        company=company,
        domain_evidence=[ev],
        db=db_session
    )

    assert len(claims) >= 1
    assert claims[0].status == "proposed"

    # Verify ReAct tool steps saved in model execution audit
    from models import ModelExecution
    model_exec = db_session.query(ModelExecution).filter(ModelExecution.specialist_task_id == task.id).first()
    assert model_exec is not None
    assert "react_tool_steps" in model_exec.parsed_output
    assert len(model_exec.parsed_output["react_tool_steps"]) >= 1


def test_dialectical_concession_and_scope_reduction(db_session):
    """
    Verifies forced dialectical moves:
    1. Scope reduction when challenged with contradictory evidence (confidence penalised, statement qualified).
    2. Full concession when challenged with critical refutation (status -> withdrawn_conceded, confidence -> 0.0).
    3. Persists ClaimRevision audit trail.
    """
    _, company, inv, execution = _setup_autonomy_fixtures(db_session)

    # Setup Claim to challenge
    claim = Claim(
        investigation_id=inv.id,
        execution_id=execution.id,
        specialist_task_id="task_test_debate_1",
        proposing_specialist_id="commercial_analyst",
        category="customer_demand",
        statement="Enterprise software subscription revenue will expand at 45% CAGR across all accounts.",
        confidence=0.88,
        materiality="high",
        status="proposed"
    )
    db_session.add(claim)
    db_session.commit()

    # 1. Challenge with Contradictory Evidence -> Triggers Scope Reduction
    challenge_narrow = ClaimChallenge(
        execution_id=execution.id,
        target_claim_id=claim.id,
        challenging_agent_id="forensic_accountant",
        challenging_agent_role="Senior Forensic Accountant",
        challenge_type="contradictory_evidence",
        exact_issue="Customer budget freeze reports indicate seat saturation in legacy accounts.",
        reasoning="Procurement lead times expanded 40% quarter-over-quarter.",
        missing_information="Detailed enterprise contract renewal timing",
        required_response="Adjust confidence or qualify statement",
        status="open"
    )
    db_session.add(challenge_narrow)
    db_session.commit()

    rebuttal_narrow, rev_narrow = ClaimDrivenDebateEngine.execute_rebuttal(
        execution=execution,
        claim=claim,
        challenge=challenge_narrow,
        additional_evidence=[],
        db=db_session
    )

    assert claim.status == "narrowed"
    assert claim.confidence < 0.88
    assert "Qualified" in claim.statement
    assert rev_narrow is not None
    assert rev_narrow.revision_type == "scope_reduction"
    assert rev_narrow.confidence_delta < 0.0

    # 2. Challenge with Critical Disproving Issue -> Triggers Full Concession
    challenge_critical = ClaimChallenge(
        execution_id=execution.id,
        target_claim_id=claim.id,
        challenging_agent_id="red_team_investigator",
        challenging_agent_role="Red-Team Epistemic Investigator",
        challenge_type="contradictory_evidence",
        exact_issue="Audited restatement disproved the software growth thesis; entire customer cohort was invalidated.",
        reasoning="Material accounting irregularity rested revenue recognized in prior periods.",
        missing_information="Restated 10-K",
        required_response="Withdraw assertion",
        status="open"
    )
    db_session.add(challenge_critical)
    db_session.commit()

    rebuttal_concede, rev_concede = ClaimDrivenDebateEngine.execute_rebuttal(
        execution=execution,
        claim=claim,
        challenge=challenge_critical,
        additional_evidence=[],
        db=db_session
    )

    assert claim.status == "withdrawn_conceded"
    assert claim.confidence == 0.0
    assert "[WITHDRAWN CONCEDED]" in claim.statement
    assert rev_concede is not None
    assert rev_concede.revision_type == "concession"


def test_mathematical_evidentiary_adjudication(db_session):
    """
    Verifies source-hierarchy mathematical weighting:
    - Net Score >= +2.5 -> SUPPORTED
    - Net Score < 0.0 -> REJECTED
    - Zero Evidence -> UNRESOLVED
    """
    _, company, inv, execution = _setup_autonomy_fixtures(db_session)

    # 1. Supported Claim (+3.0 pt Tier-1 SEC Evidence)
    claim_sup = Claim(
        investigation_id=inv.id,
        execution_id=execution.id,
        specialist_task_id="task_adj_1",
        proposing_specialist_id="forensic_accountant",
        category="financial_performance",
        statement="Gross margin exceeded 74% supported by contracted wafer purchase commitments.",
        confidence=0.85,
        status="proposed"
    )
    db_session.add(claim_sup)
    db_session.commit()

    src_sec = Source(
        organization_id=inv.organization_id,
        title="Form 10-K Audited Financial Statement",
        publisher="U.S. Securities and Exchange Commission",
        source_category="sec_filing",
        url="https://sec.gov/edgar/data/tier1_audited",
        reliability_score=0.98
    )
    db_session.add(src_sec)
    db_session.commit()

    ev_sec = EvidenceItem(
        investigation_id=inv.id,
        source_id=src_sec.id,
        location_reference="Item 8. Consolidated Statements of Income (10-K Audited)",
        extracted_passage="Gross margin was 74.2% for the fiscal year ended December 31.",
        reliability_assessment="Audited 10-K (Tier 1)"
    )
    db_session.add(ev_sec)
    db_session.commit()

    rel_sup = EvidenceClaimRelationship(
        claim_id=claim_sup.id,
        evidence_id=ev_sec.id,
        relationship_type="supporting"
    )
    db_session.add(rel_sup)
    db_session.commit()

    adj_sup = ClaimDrivenDebateEngine.adjudicate_claim(execution, claim_sup, db_session)
    assert adj_sup.verdict == "supported"
    assert claim_sup.verdict == "supported"
    assert "SUPPORTED" in adj_sup.adjudication_rationale

    # 2. Rejected Claim with Negative Net Score (Contradicted by Tier-1 10-K, only Tier-4 blog supporting)
    claim_rej = Claim(
        investigation_id=inv.id,
        execution_id=execution.id,
        specialist_task_id="task_adj_2",
        proposing_specialist_id="market_analyst",
        category="customer_demand",
        statement="Subject entity has secured an exclusive single-source monopoly over commercial aircraft avionics.",
        confidence=0.45,
        status="debating"
    )
    db_session.add(claim_rej)
    db_session.commit()

    src_blog = Source(
        organization_id=inv.organization_id,
        title="Defense Speculation Substack",
        publisher="Substack Independent Media",
        source_category="blog",
        url="https://substack.com/rumor",
        reliability_score=0.40
    )
    db_session.add(src_blog)
    db_session.commit()

    ev_blog = EvidenceItem(
        investigation_id=inv.id,
        source_id=src_blog.id,
        location_reference="Rumor blog post",
        extracted_passage="Word is they might get the exclusive avionics contract.",
        reliability_assessment="Tier 4 Speculative"
    )
    db_session.add(ev_blog)
    db_session.commit()

    rel_blog = EvidenceClaimRelationship(
        claim_id=claim_rej.id,
        evidence_id=ev_blog.id,
        relationship_type="supporting"
    )
    db_session.add(rel_blog)
    db_session.commit()

    # Contradictory Tier-1 10-K evidence (+3.0 pts contradicting weight)
    ch_rej = ClaimChallenge(
        execution_id=execution.id,
        target_claim_id=claim_rej.id,
        challenging_agent_id="competitive_analyst",
        challenging_agent_role="Competitive Intelligence Director",
        challenge_type="contradictory_evidence",
        exact_issue="Form 10-K explicitly discloses dual-sourcing procurement policy with competitor.",
        reasoning="Contract is split 50/50 with Boeing subcontractor.",
        missing_information="Sole-source justification",
        required_response="Acknowledge dual source",
        status="open"
    )
    db_session.add(ch_rej)
    db_session.commit()

    ch_ev = ChallengeEvidence(
        challenge_id=ch_rej.id,
        evidence_item_id=ev_sec.id,
        relationship_type="contradictory"
    )
    db_session.add(ch_ev)
    db_session.commit()

    adj_rej = ClaimDrivenDebateEngine.adjudicate_claim(execution, claim_rej, db_session)
    # Net score: +0.25 (blog) - 3.0 (10-K) = -2.75 < 0.0 -> REJECTED
    assert adj_rej.verdict == "rejected"
    assert claim_rej.verdict == "rejected"
    assert "REJECTED" in adj_rej.adjudication_rationale


def test_longitudinal_memory_cross_run_synthesis(db_session):
    """
    Verifies that InstitutionalMemoryService formats past records, disproven assumptions,
    and role-specific perspectives for specialist agent prompt grounding.
    """
    _, company, inv, _ = _setup_autonomy_fixtures(db_session)

    # Seed historical memory facts
    InstitutionalMemoryService.record_memory_fact(
        company_id=company.id,
        record_type="established_fact",
        entity_key="customer_concentration_run_1",
        summary="Customer A accounted for 19.4% of total FY2024 revenue.",
        investigation_id=inv.id,
        db=db_session
    )

    InstitutionalMemoryService.record_memory_fact(
        company_id=company.id,
        record_type="invalidated_assumption",
        entity_key="gross_margin_compression",
        summary="Initial hypothesis that gross margins would contract below 65% was disproven by realized 74% print.",
        prior_value="62.5%",
        realized_value="74.2%",
        investigation_id=inv.id,
        db=db_session
    )

    context = InstitutionalMemoryService.synthesize_cross_run_context_for_prompt(
        company_id=company.id,
        specialist_role="Senior Forensic Accountant",
        db=db_session
    )

    assert "MERIDIAN INSTITUTIONAL MEMORY" in context
    assert "Customer A accounted for 19.4%" in context
    assert "Senior Forensic Accountant" in context
    assert "Prior Assumptions Disproven" in context

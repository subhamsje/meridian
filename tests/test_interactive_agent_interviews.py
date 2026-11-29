"""
Unit and Integration Tests for Interactive Specialist Agent Interview System
(tests/test_interactive_agent_interviews.py)
"""

import os
import sys
import pytest
from fastapi.testclient import TestClient

# Ensure apps/api is in Python path for test execution
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "apps", "api"))

from database import init_db
from main import app
from models import (
    Company, Organization, User, Investigation, InvestigationStatus,
    SpecialistTask, EvidenceItem, Source, Claim
)
from extended_models import AgentInterviewSession, AgentInterviewMessage
from agent_interview_service import AgentInterviewService


def _ensure_fixture_data(db):
    org = db.query(Organization).first()
    if not org:
        org = Organization(id="test-org-interview-1", name="Interview Capital", slug="interview-cap")
        db.add(org)
        db.commit()

    company = db.query(Company).filter(Company.ticker == "TEST_INTERVIEW").first()
    if not company:
        company = Company(
            id="comp-interview-1",
            name="Interview Semiconductor Corp",
            ticker="TEST_INTERVIEW",
            company_type="public",
            description="High-frequency compute hardware manufacturer"
        )
        db.add(company)
        db.commit()

    inv = db.query(Investigation).filter(Investigation.id == "inv-interview-test-1").first()
    if not inv:
        inv = Investigation(
            id="inv-interview-test-1",
            organization_id=org.id,
            company_id=company.id,
            title="Forensic Audit of Compute Disclosures",
            status="completed"
        )
        db.add(inv)
        db.commit()

    src = db.query(Source).filter(Source.url == "https://sec.gov/edgar/data/test_interview").first()
    if not src:
        src = Source(
            organization_id=org.id,
            title="Form 10-K Audited Financial Report",
            publisher="U.S. Securities & Exchange Commission",
            source_category="sec_filing",
            url="https://sec.gov/edgar/data/test_interview",
            reliability_score=0.98
        )
        db.add(src)
        db.commit()

    ev = db.query(EvidenceItem).filter(EvidenceItem.investigation_id == inv.id).first()
    if not ev:
        ev = EvidenceItem(
            investigation_id=inv.id,
            source_id=src.id,
            location_reference="Consolidated Balance Sheet, Footnote 4",
            extracted_passage="Inventories totaled $1.2B at year-end, consisting of raw silicon wafers and advanced packaged modules with no obsolescence write-downs recorded.",
            reliability_assessment="Audited 10-K Footnote (98% confidence)"
        )
        db.add(ev)
        db.commit()

    claim = db_session = db.query(Claim).filter(Claim.investigation_id == inv.id).first()
    if not claim:
        claim = Claim(
            investigation_id=inv.id,
            proposing_specialist_id="forensic_accountant",
            category="balance_sheet_integrity",
            statement="Inventory buildup is covered by contracted hyperscaler commitments and presents minimal markdown risk.",
            confidence=0.91,
            materiality="high",
            status="verified"
        )
        db.add(claim)
        db.commit()

    return inv, claim


def test_specialist_interview_multi_turn_and_boundary_demur(db_session, client):
    """
    Verifies that:
    1. Multi-turn interview sessions are created and persisted with message history and token tracking.
    2. Constitutional boundary enforcement: Inquiring about geopolitics to the forensic accountant
       causes the agent to politely demur and suggest the Sovereign Risk Officer.
    3. Grounded inquiries return primary evidence passages and claims without hallucinating.
    """
    inv, claim = _ensure_fixture_data(db_session)

    # --- Test Grounded In-Scope Query via Service ---
    resp_in_scope = AgentInterviewService.handle_user_query(
        investigation_id=inv.id,
        specialist_role="forensic_accountant",
        user_prompt="Why did you conclude that inventory buildup presents minimal markdown risk?",
        db=db_session
    )
    assert resp_in_scope["demurred"] is False
    assert resp_in_scope["tokens_consumed"] > 0
    assert len(resp_in_scope["supporting_evidence_ids"]) > 0
    assert "forensic examination" in resp_in_scope["content"].lower()

    # --- Test Out-of-Scope Demurral via Service ---
    resp_demur = AgentInterviewService.handle_user_query(
        investigation_id=inv.id,
        specialist_role="forensic_accountant",
        user_prompt="What are the geopolitical military risks and Taiwan sanctions facing this company?",
        db=db_session
    )
    assert resp_demur["demurred"] is True
    assert "sovereign_risk_analyst" in resp_demur.get("recommended_specialist", "")
    assert "Sovereign Risk Officer" in resp_demur["content"]

    # --- Verify Multi-Turn Message History Persistence ---
    history = AgentInterviewService.get_interview_history(
        investigation_id=inv.id,
        specialist_role="forensic_accountant",
        db=db_session
    )
    assert len(history) >= 4  # 2 user queries + 2 specialist responses
    assert all("content" in m for m in history)


def test_analyst_research_directive_dispatch(db_session):
    """
    Verifies that issuing an actionable research directive to a specialist:
    1. Spawns targeted source and evidence retrieval.
    2. Registers a newly verified Claim without corrupting existing claims.
    3. Records the directive and acknowledgment in the persistent interview session.
    """
    inv, claim = _ensure_fixture_data(db_session)
    assert inv is not None

    initial_claims_count = db_session.query(Claim).filter(Claim.investigation_id == inv.id).count()

    directive_prompt = "Audit customer concentration disclosures in latest 10-K footnotes for hyperscaler dependency"
    directive_res = AgentInterviewService.execute_research_directive(
        investigation_id=inv.id,
        specialist_role="forensic_accountant",
        directive_prompt=directive_prompt,
        db=db_session
    )

    assert directive_res["status"] == "directive_completed"
    assert directive_res["claim_id"] is not None
    assert directive_res["evidence_id"] is not None

    # Verify newly created claim in database
    new_claim = db_session.query(Claim).filter(Claim.id == directive_res["claim_id"]).first()
    assert new_claim is not None
    assert new_claim.proposing_specialist_id == "forensic_accountant"
    assert "hyperscaler dependency" in new_claim.statement.lower()

    # Total claims increased by 1
    new_claims_count = db_session.query(Claim).filter(Claim.investigation_id == inv.id).count()
    assert new_claims_count == initial_claims_count + 1


def test_agent_interview_api_routes(client, db_session):
    """
    Verifies the HTTP endpoints:
    - POST /api/v1/investigations/{id}/agents/{agent_id}/interview/messages
    - GET  /api/v1/investigations/{id}/agents/{agent_id}/interview/history
    - POST /api/v1/investigations/{id}/agents/{agent_id}/research-directive
    - POST /api/v1/investigations/{id}/debate/intervene
    """
    inv, claim = _ensure_fixture_data(db_session)

    # 1. Send interview message
    resp_msg = client.post(
        f"/api/v1/investigations/{inv.id}/agents/forensic_accountant/interview/messages",
        json={"content": "Can you summarize the depreciation methodology used?"}
    )
    assert resp_msg.status_code == 200
    data_msg = resp_msg.json()
    assert "content" in data_msg
    assert data_msg["sender"] == "specialist"

    # 2. Get history
    resp_hist = client.get(
        f"/api/v1/investigations/{inv.id}/agents/forensic_accountant/interview/history"
    )
    assert resp_hist.status_code == 200
    data_hist = resp_hist.json()
    assert isinstance(data_hist, list)
    assert len(data_hist) > 0

    # 3. Post research directive
    resp_dir = client.post(
        f"/api/v1/investigations/{inv.id}/agents/forensic_accountant/research-directive",
        json={"directive": "Verify capital expenditure run-rate against foundry wafer commitments"}
    )
    assert resp_dir.status_code == 200
    data_dir = resp_dir.json()
    assert data_dir["status"] == "directive_completed"
    assert "claim_id" in data_dir

    # 4. Debate floor intervention
    resp_intervene = client.post(
        f"/api/v1/investigations/{inv.id}/debate/intervene",
        json={
            "claim_id": claim.id,
            "analyst_note": "Analyst interjection: competitor ASIC capacity exceeds guidance",
            "counter_evidence": "Recent supply chain filings indicate hyperscalers deployed 40% internal silicon."
        }
    )
    assert resp_intervene.status_code == 200
    data_intervene = resp_intervene.json()
    assert data_intervene["status"] in ["intervention_recorded", "analyst_evidence_injected"]
    assert "claim_id" in data_intervene

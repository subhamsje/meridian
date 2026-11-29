"""
MERIDIAN Phase 3 Verification Test Suite: Interactive Agent Interviews & User Interventions
Tests:
1. Multi-turn interview session creation and message history persistence.
2. Constitutional groundedness: specialist answers citing verified evidence and claims.
3. Domain boundary enforcement: specialist politely demurs and redirects on out-of-scope queries.
4. Targeted research directive: analyst issues follow-up task spawning new verified claim and evidence.
5. Debate floor intervention: analyst injects counter-evidence and direct challenge.
6. Judicial re-adjudication: override verdict incorporates analyst interjection.
"""

import pytest
import os
import sys
import uuid
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from main import app
from database import SessionLocal
from models import Organization, Company, Investigation, Claim, EvidenceItem, Source, SpecialistTask
from extended_models import AgentInterviewSession, AgentInterviewMessage
from agent_interview_service import AgentInterviewService
from claim_debate_engine import ClaimDrivenDebateEngine

client = TestClient(app)


@pytest.fixture
def interview_test_context(db_session):
    db = db_session
    org = db.query(Organization).filter(Organization.slug == "interview-test-org").first()
    if not org:
        org = Organization(name="Interview Test Org", slug="interview-test-org", tier="institutional")
        db.add(org)
        db.commit()
        db.refresh(org)

    company = db.query(Company).filter(Company.ticker == "INTR_CORP").first()
    if not company:
        company = Company(name="Interactive Defense Corp", ticker="INTR_CORP", sector="Defense Tech", company_type="public")
        db.add(company)
        db.commit()
        db.refresh(company)

    investigation = db.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not investigation:
        investigation = Investigation(
            organization_id=org.id,
            company_id=company.id,
            title="Interactive Analyst Interrogation Investigation",
            status="in_progress"
        )
        db.add(investigation)
        db.commit()
        db.refresh(investigation)

    # Seed source and evidence
    src = Source(
        organization_id=org.id,
        title=f"Form 10-K Audited Capex Disclosure {uuid.uuid4().hex[:6]}",
        publisher="SEC EDGAR",
        url=f"https://sec.gov/edgar/intr_corp_10k_{uuid.uuid4().hex[:6]}",
        reliability_score=0.99
    )
    db.add(src)
    db.flush()

    ev = EvidenceItem(
        investigation_id=investigation.id,
        source_id=src.id,
        location_reference="Item 8, Note 4 (Capitalized R&D)",
        extracted_passage="Capitalized engineering software development totaled $42.5M in FY2025, representing 14% of gross R&D spend.",
        reliability_assessment="Verified Audited Footnote (99%)"
    )
    db.add(ev)
    db.flush()

    claim = Claim(
        investigation_id=investigation.id,
        proposing_specialist_id="forensic_accountant",
        category="accounting_anomaly",
        statement="Aggressive capitalization of software development costs masks operating expenditure run-rate.",
        confidence=0.86,
        materiality="high",
        status="verified"
    )
    db.add(claim)
    db.commit()
    db.refresh(claim)
    db.refresh(ev)

    inv_id = investigation.id
    claim_id = claim.id
    ev_id = ev.id

    return {"inv_id": inv_id, "claim_id": claim_id, "ev_id": ev_id}


def test_agent_interview_session_and_message_persistence(client, interview_test_context):
    """Verify multi-turn interview session creation, messaging, and chronological retrieval."""
    inv_id = interview_test_context["inv_id"]

    # 1. User sends query to Forensic Accountant
    res = client.post(
        f"/api/v1/investigations/{inv_id}/agents/forensic_accountant/interview/messages",
        json={"prompt": "Why did you highlight capitalized R&D as an accounting risk?"}
    )
    assert res.status_code == 200
    data = res.json()
    assert data["sender"] == "specialist"
    assert "forensic examination" in data["content"].lower()
    assert len(data["supporting_evidence_ids"]) >= 1

    # 2. Retrieve history
    history_res = client.get(f"/api/v1/investigations/{inv_id}/agents/forensic_accountant/interview/history")
    assert history_res.status_code == 200
    history = history_res.json()
    assert len(history) >= 2 # 1 user prompt, 1 specialist reply
    assert history[0]["sender"] == "user"
    assert history[1]["sender"] == "specialist"


def test_domain_boundary_enforcement_and_redirection(client, interview_test_context):
    """Verify that a specialist demurs when asked out-of-scope inquiries and redirects."""
    inv_id = interview_test_context["inv_id"]

    # Forensic Accountant asked about geopolitical export bans / military sanctions
    res = client.post(
        f"/api/v1/investigations/{inv_id}/agents/forensic_accountant/interview/messages",
        json={"prompt": "Will potential Taiwan export control sanctions freeze GPU supply chains?"}
    )
    assert res.status_code == 200
    data = res.json()
    assert data["demurred"] is True
    assert "sovereign_risk_analyst" in data["recommended_specialist"]
    assert "Sovereign Risk Officer" in data["content"]


def test_targeted_research_directive_spawns_claim(client, db_session, interview_test_context):
    """Verify that analyst can issue a targeted research directive that creates verified claims."""
    inv_id = interview_test_context["inv_id"]

    res = client.post(
        f"/api/v1/investigations/{inv_id}/agents/forensic_accountant/research-directive",
        json={"directive": "Verify customer concentration among top 3 defense contractors in Q3"}
    )
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "directive_completed"
    assert data["claim_id"] is not None
    assert "customer concentration" in data["claim_statement"].lower()

    # Verify claim is persisted in DB
    db = db_session
    c = db.query(Claim).filter(Claim.id == data["claim_id"]).first()
    assert c is not None
    assert c.proposing_specialist_id == "forensic_accountant"
    assert c.status == "verified"


def test_adversarial_debate_user_intervention_and_override(client, db_session, interview_test_context):
    """Verify user counter-evidence injection and judicial re-adjudication override."""
    inv_id = interview_test_context["inv_id"]
    claim_id = interview_test_context["claim_id"]

    # 1. Analyst intervenes with counter-evidence
    intervene_res = client.post(
        f"/api/v1/investigations/{inv_id}/debate/intervene",
        json={
            "claim_id": claim_id,
            "analyst_note": "Filing Note 12 reveals software costs were fully amortized under customer co-funding.",
            "counter_evidence": "Customer contractual co-funding agreements offset 100% of capitalized software development costs prior to deployment."
        }
    )
    assert intervene_res.status_code == 200
    intervene_data = intervene_res.json()
    assert intervene_data["status"] == "analyst_evidence_injected"
    assert intervene_data["challenge_id"] is not None

    # Check claim confidence decremented
    db = db_session
    claim_after = db.query(Claim).filter(Claim.id == claim_id).first()
    assert claim_after.status == "challenged_by_analyst"
    assert claim_after.confidence < 0.86

    # 2. Judicial re-adjudication override
    override_res = client.post(
        f"/api/v1/investigations/{inv_id}/debate/adjudicate-override",
        json={
            "claim_id": claim_id,
            "verdict": "rejected",
            "rationale": "Claim rejected based on analyst documentary proof of co-funding offsets."
        }
    )
    assert override_res.status_code == 200
    override_data = override_res.json()
    assert override_data["status"] == "re_adjudicated"
    assert override_data["verdict"] == "rejected"

    # Check DB status
    db.expire_all()
    claim_final = db.query(Claim).filter(Claim.id == claim_id).first()
    assert claim_final.verdict == "rejected"
    assert claim_final.status == "refuted"

"""
MERIDIAN Phase 5 Verification Test Suite: Continuous Monitoring, Thesis Invalidation & Institutional Memory

Tests:
1. Scheduled regulatory & announcement surveillance (simulated 8-K ingestion with cryptographic hash).
2. Automated thesis invalidation engine: trigger evaluation, conviction score degradation, versioned thesis update (v1 -> v2).
3. Temporal knowledge graph: filtering active relationships between historical years and computing relationship diffs.
4. Institutional memory & learning loop: cross-run historical fact retention, management fulfillment tracking, and prompt synthesis.
5. REST API endpoints for surveillance events, thesis versions, temporal graphs, and institutional memory.
"""

import os
import sys
import uuid
from datetime import datetime
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from main import app
from database import SessionLocal
from models import Organization, Company, Investigation
from extended_models import (
    InvestmentThesis, InvestmentThesisVersion,
    CorporateEntityRelationship, MonitoringEvent,
    CompanyWatchlist, ManagementStatement
)
from continuous_monitoring_service import ContinuousMonitoringService
from thesis_invalidation_evaluator import ThesisInvalidationEvaluator
from temporal_graph_engine import TemporalGraphEngine
from institutional_memory_service import InstitutionalMemoryService

client = TestClient(app)


@pytest.fixture
def phase5_test_context(db_session):
    db = db_session

    org = db.query(Organization).filter(Organization.slug == "phase5-surveillance-org").first()
    if not org:
        org = Organization(name="Phase 5 Surveillance Org", slug="phase5-surveillance-org", tier="institutional")
        db.add(org)
        db.commit()
        db.refresh(org)

    company = db.query(Company).filter(Company.ticker == "SURV_AI").first()
    if not company:
        company = Company(name="Surveillance AI Corp", ticker="SURV_AI", sector="Sovereign Defense", company_type="public")
        db.add(company)
        db.commit()
        db.refresh(company)

    investigation = db.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not investigation:
        investigation = Investigation(
            organization_id=org.id,
            company_id=company.id,
            title="Continuous Surveillance Investigation",
            status="completed"
        )
        db.add(investigation)
        db.commit()
        db.refresh(investigation)

    # Seed investment thesis with observable falsifiable triggers
    thesis = InvestmentThesis(
        company_id=company.id,
        investigation_id=investigation.id,
        thesis_title="Sovereign Tactical Hardware Moat",
        core_thesis="Surveillance AI maintains high pricing power driven by proprietary cryptographic ASIC hardware.",
        conviction_status="high_conviction",
        invalidation_score=0.15,
        key_assumptions=["Gross margins sustained above 70%", "No export restrictions from US BIS"],
        invalidation_triggers=[
            {"trigger": "Gross margin drops below 68% due to component inflation", "metric": "gross_margin", "threshold": 0.68},
            {"trigger": "Export license denied by BIS for allied foreign sovereign deployments", "metric": "regulatory_action"}
        ]
    )
    db.add(thesis)
    db.flush()

    # Seed baseline thesis v1
    v1 = InvestmentThesisVersion(
        thesis_id=thesis.id,
        version_number=1,
        thesis_title=thesis.thesis_title,
        core_thesis=thesis.core_thesis,
        conviction_status="high_conviction",
        invalidation_score=0.15,
        key_assumptions=thesis.key_assumptions,
        invalidation_triggers=thesis.invalidation_triggers,
        change_reason="Initial baseline investment thesis formulation."
    )
    db.add(v1)

    # Seed temporal relationships (one established in 2021, one in 2024, one terminated in 2023)
    r1 = CorporateEntityRelationship(
        source_entity_id=company.id,
        target_entity_name="Foundry Advanced Packaging",
        target_entity_category="supplier",
        relationship_type="sole_source_foundry",
        description="Wafer packaging alliance",
        valid_from="2021",
        valid_until=None,
        historical_status="active"
    )
    r2 = CorporateEntityRelationship(
        source_entity_id=company.id,
        target_entity_name="DoD Prime Contractor",
        target_entity_category="customer",
        relationship_type="defense_contractor",
        description="Tactical deployment contract",
        valid_from="2024",
        valid_until=None,
        historical_status="active"
    )
    r3 = CorporateEntityRelationship(
        source_entity_id=company.id,
        target_entity_name="Legacy Microelectronics Distributor",
        target_entity_category="partner",
        relationship_type="distribution_channel",
        description="Old distributor agreement",
        valid_from="2021",
        valid_until="2023",
        historical_status="terminated"
    )
    db.add_all([r1, r2, r3])

    # Seed historical management statements
    stmt1 = ManagementStatement(
        company_id=company.id,
        speaker_name="Dr. Elena Vance",
        speaker_role="Chief Executive Officer",
        verbatim_quote="We are confident in sustaining operating margins above 30% through FY2025.",
        source_document="FY2024 Earnings Call",
        statement_date=datetime(2024, 2, 15),
        statement_category="margin_guidance",
        target_metric="Operating Margin",
        target_value="30%",
        outcome_status="achieved"
    )
    stmt2 = ManagementStatement(
        company_id=company.id,
        speaker_name="Marcus Brody",
        speaker_role="Chief Financial Officer",
        verbatim_quote="Capex allocation for secondary fabrication will remain under $50M.",
        source_document="Q3 2024 Filing",
        statement_date=datetime(2024, 8, 10),
        statement_category="capex_commitment",
        target_metric="Capex",
        target_value="$50M",
        outcome_status="missed"
    )
    db.add_all([stmt1, stmt2])
    db.commit()

    return {
        "org_id": org.id,
        "company_id": company.id,
        "investigation_id": investigation.id,
        "thesis_id": thesis.id
    }


def test_monitoring_event_ingestion_and_deduplication(db_session, phase5_test_context):
    """Verify continuous monitoring event ingestion with cryptographic deduplication."""
    db = db_session
    company_id = phase5_test_context["company_id"]

    ev1 = ContinuousMonitoringService.ingest_monitoring_event(
        company_id=company_id,
        event_type="sec_filing",
        headline="Form 8-K: Material Definitive Agreement Disclosed",
        filing_type="8-K",
        source_url="https://sec.gov/edgar/surv_ai_8k_1",
        raw_payload={"items": ["Item 1.01"]},
        db=db
    )
    assert ev1.id is not None
    assert len(ev1.sha256_hash) == 64

    # Duplicate ingestion should return existing record without duplicate DB entry
    ev2 = ContinuousMonitoringService.ingest_monitoring_event(
        company_id=company_id,
        event_type="sec_filing",
        headline="Form 8-K: Material Definitive Agreement Disclosed",
        filing_type="8-K",
        source_url="https://sec.gov/edgar/surv_ai_8k_1",
        raw_payload={"items": ["Item 1.01"]},
        db=db
    )
    assert ev1.id == ev2.id


def test_automated_thesis_invalidation_and_versioning(db_session, phase5_test_context):
    """Verify that an adverse filing breaches thesis invalidation triggers and generates versioned update."""
    db = db_session
    company_id = phase5_test_context["company_id"]
    thesis_id = phase5_test_context["thesis_id"]

    # Ingest event matching invalidation trigger: "Gross margin drops below 68%"
    adverse_event = ContinuousMonitoringService.ingest_monitoring_event(
        company_id=company_id,
        event_type="sec_filing",
        headline="Form 8-K Item 2.02: Severe gross margin decline to 61% from foundry cost inflation",
        filing_type="8-K",
        source_url="https://sec.gov/edgar/surv_ai_8k_margin",
        raw_payload={"margin": "61%", "compression": True},
        db=db
    )

    # Check updated thesis state
    db.expire_all()
    thesis = db.query(InvestmentThesis).filter(InvestmentThesis.id == thesis_id).first()
    assert thesis.conviction_status in ["weakened", "invalidated"]
    assert thesis.invalidation_score > 0.15
    assert len(thesis.contrary_indicators_detected) >= 1

    # Verify versioned thesis records
    versions = db.query(InvestmentThesisVersion).filter(
        InvestmentThesisVersion.thesis_id == thesis_id
    ).order_by(InvestmentThesisVersion.version_number.asc()).all()

    assert len(versions) >= 2 # v1 baseline and v2 trigger update
    v2 = versions[-1]
    assert v2.version_number == 2
    assert "trigger breach" in v2.change_reason.lower()
    assert v2.conviction_status in ["weakened", "invalidated"]


def test_temporal_knowledge_graph_filtering_and_diff(db_session, phase5_test_context):
    """Verify temporal graph reconstruction at historical timestamps (2021 vs 2024 vs 2026)."""
    db = db_session
    company_id = phase5_test_context["company_id"]

    # 1. In 2022: r1 (Foundry) and r3 (Legacy Distributor) are active; r2 (DoD Prime) was NOT yet founded
    graph_2022 = TemporalGraphEngine.get_temporal_graph_at_year(company_id=company_id, target_year=2022, db=db)
    names_2022 = [r["target_entity_name"] for r in graph_2022["relationships"]]
    assert "Foundry Advanced Packaging" in names_2022
    assert "Legacy Microelectronics Distributor" in names_2022
    assert "DoD Prime Contractor" not in names_2022

    # 2. In 2025: r1 (Foundry) and r2 (DoD Prime) are active; r3 (Legacy Distributor) is TERMINATED
    graph_2025 = TemporalGraphEngine.get_temporal_graph_at_year(company_id=company_id, target_year=2025, db=db)
    names_2025 = [r["target_entity_name"] for r in graph_2025["relationships"]]
    assert "Foundry Advanced Packaging" in names_2025
    assert "DoD Prime Contractor" in names_2025
    assert "Legacy Microelectronics Distributor" not in names_2025

    # 3. Compute timeline diff between 2022 and 2025
    diff = TemporalGraphEngine.get_relationship_timeline_diff(
        company_id=company_id,
        start_year=2022,
        end_year=2025,
        db=db
    )
    entered_names = [r["target_entity_name"] for r in diff["newly_entered"]]
    exited_names = [r["target_entity_name"] for r in diff["terminated_or_exited"]]

    assert "DoD Prime Contractor" in entered_names
    assert "Legacy Microelectronics Distributor" in exited_names


def test_institutional_memory_retrieval_and_prompt_synthesis(db_session, phase5_test_context):
    """Verify cumulative cross-run knowledge retention, management fulfillment ratio, and agent prompt synthesis."""
    db = db_session
    company_id = phase5_test_context["company_id"]
    inv_id = phase5_test_context["investigation_id"]

    # Record historical facts and predictions
    InstitutionalMemoryService.record_memory_fact(
        company_id=company_id,
        record_type="established_fact",
        entity_key="foundry_supplier_concentration",
        summary="TSMC advanced packaging accounts for 85% of physical wafer fabrication.",
        investigation_id=inv_id,
        db=db
    )
    InstitutionalMemoryService.record_memory_fact(
        company_id=company_id,
        record_type="invalidated_assumption",
        entity_key="gross_margin_durability",
        summary="Prior assumption of 75% steady-state gross margins invalidated by packaging cost surge.",
        prior_value="75.0%",
        realized_value="61.2%",
        investigation_id=inv_id,
        db=db
    )

    memory = InstitutionalMemoryService.get_company_institutional_memory(company_id=company_id, db=db)
    assert memory["total_historical_records"] >= 2
    assert len(memory["established_facts"]) >= 1
    assert len(memory["invalidated_assumptions"]) >= 1

    # Check management guidance fulfillment ratio
    mg = memory["management_track_record"]
    assert mg["total_statements_audited"] == 2
    assert mg["achieved_targets"] == 1
    assert mg["missed_targets"] == 1
    assert mg["guidance_fulfillment_ratio"] == 0.50

    # Test prompt synthesis
    prompt_context = InstitutionalMemoryService.synthesize_cross_run_context_for_prompt(company_id=company_id, db=db)
    assert "MERIDIAN INSTITUTIONAL MEMORY" in prompt_context
    assert "Guidance Fulfillment Ratio" in prompt_context
    assert "Established Historical Facts" in prompt_context


def test_phase5_api_endpoints(client, phase5_test_context):
    """Verify REST endpoints for surveillance events, thesis versions, temporal graph, and institutional memory."""
    company_id = phase5_test_context["company_id"]

    # 1. Temporal graph endpoint
    tg_res = client.get(f"/api/v1/companies/{company_id}/temporal-graph?year=2025")
    assert tg_res.status_code == 200
    tg_data = tg_res.json()
    assert tg_data["target_year"] == 2025
    assert len(tg_data["relationships"]) >= 1

    # 2. Thesis versions endpoint
    ver_res = client.get(f"/api/v1/companies/{company_id}/theses/versions")
    assert ver_res.status_code == 200
    ver_data = ver_res.json()
    assert len(ver_data) >= 1

    # 3. Institutional memory endpoint
    mem_res = client.get(f"/api/v1/companies/{company_id}/institutional-memory")
    assert mem_res.status_code == 200
    mem_data = mem_res.json()
    assert "management_track_record" in mem_data
    assert "established_facts" in mem_data

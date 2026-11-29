"""
MERIDIAN Phase 6 Verification Test Suite: Multi-Company Comparison & Enterprise Exports

Tests:
1. Multi-company comparison matrix synthesis across 2 to 5 entities.
2. Production-grade multi-sheet Excel (.xlsx) financial model generation with openpyxl.
3. Full provenance JSON, tabular CSV, and schema.org JSON-LD export serialization.
4. Run-to-run investigation diffing and claim status transition tracking.
5. End-to-end FastAPI endpoints for comparisons, Excel models, JSON, CSV, JSON-LD, and run diffs.
"""

import io
import os
import sys
import uuid
import pytest
from openpyxl import load_workbook
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from main import app
from database import SessionLocal
from models import Organization, Company, Investigation, Claim, Source, EvidenceItem
from extended_models import (
    InvestmentThesis, NormalizedFinancialStatement,
    FinancialRatioRecord, ManagementStatement, FinancialAnomalyRecord
)
from company_comparison_engine import CompanyComparisonEngine
from excel_financial_exporter import ExcelFinancialExporter
from export_serialization_service import ExportSerializationService
from run_comparison_service import RunComparisonService

client = TestClient(app)


@pytest.fixture
def phase6_test_context(db_session):
    db = db_session

    org = db.query(Organization).filter(Organization.slug == "phase6-export-org").first()
    if not org:
        org = Organization(name="Phase 6 Export Org", slug="phase6-export-org", tier="institutional")
        db.add(org)
        db.commit()
        db.refresh(org)

    # Seed 2 comparative companies
    c1 = db.query(Company).filter(Company.ticker == "ALPHA_AI").first()
    if not c1:
        c1 = Company(name="Alpha AI Systems", ticker="ALPHA_AI", sector="Semiconductors", company_type="public")
        db.add(c1)

    c2 = db.query(Company).filter(Company.ticker == "BETA_CHIP").first()
    if not c2:
        c2 = Company(name="Beta Microdevices", ticker="BETA_CHIP", sector="Semiconductors", company_type="public")
        db.add(c2)

    db.commit()
    db.refresh(c1)
    db.refresh(c2)

    # Seed an investigation for c1
    inv1 = Investigation(
        organization_id=org.id,
        company_id=c1.id,
        title="Alpha AI Initial Investigation",
        status="completed"
    )
    db.add(inv1)
    db.commit()
    db.refresh(inv1)

    # Seed thesis for c1
    thesis1 = InvestmentThesis(
        company_id=c1.id,
        investigation_id=inv1.id,
        thesis_title="Accelerated Computing Dominance",
        core_thesis="Alpha AI dominates sovereign compute with 75% gross margins.",
        conviction_status="high_conviction",
        invalidation_score=0.10,
        invalidation_triggers=[{"trigger": "Gross margin drops below 68%"}]
    )
    db.add(thesis1)

    # Seed financial ratios
    r1 = FinancialRatioRecord(
        company_id=c1.id,
        fiscal_year=2025,
        fiscal_period="FY",
        ratio_category="profitability",
        ratio_name="gross_margin_pct",
        value=0.745,
        formula="GrossProfit / Revenue"
    )
    r2 = FinancialRatioRecord(
        company_id=c2.id,
        fiscal_year=2025,
        fiscal_period="FY",
        ratio_category="profitability",
        ratio_name="gross_margin_pct",
        value=0.520,
        formula="GrossProfit / Revenue"
    )
    db.add_all([r1, r2])

    # Seed claims for inv1
    clm1 = Claim(
        investigation_id=inv1.id,
        proposing_specialist_id="forensic_accountant",
        category="accounting_quality",
        statement="Gross margins sustained above 74% across audited quarters.",
        confidence=0.92,
        status="verified"
    )
    db.add(clm1)

    # Seed second investigation for run comparison
    inv2 = Investigation(
        organization_id=org.id,
        company_id=c1.id,
        title="Alpha AI Follow-Up Investigation (6 Months Later)",
        status="completed"
    )
    db.add(inv2)
    db.commit()
    db.refresh(inv2)

    clm2 = Claim(
        investigation_id=inv2.id,
        proposing_specialist_id="forensic_accountant",
        category="accounting_quality",
        statement="Gross margins sustained above 74% across audited quarters.",
        confidence=0.70, # Decreased confidence
        status="challenged_by_analyst"
    )
    clm3_new = Claim(
        investigation_id=inv2.id,
        proposing_specialist_id="sovereign_risk_analyst",
        category="geopolitical",
        statement="Foreign export restrictions reduce addressable foundry packaging capacity by 18%.",
        confidence=0.88,
        status="verified"
    )
    db.add_all([clm2, clm3_new])
    db.commit()

    return {
        "org_id": org.id,
        "c1_id": c1.id,
        "c2_id": c2.id,
        "inv1_id": inv1.id,
        "inv2_id": inv2.id
    }


def test_company_comparison_engine(db_session, phase6_test_context):
    """Verify multi-company comparison matrix across financial, valuation, and thesis benchmarks."""
    db = db_session
    c1_id = phase6_test_context["c1_id"]
    c2_id = phase6_test_context["c2_id"]

    comparison = CompanyComparisonEngine.compare_companies(
        company_identifiers=[c1_id, c2_id],
        db=db
    )

    assert comparison["compared_companies_count"] == 2
    assert "benchmarks" in comparison
    assert comparison["benchmarks"]["margin_leader"] == "Alpha AI Systems"
    assert comparison["benchmarks"]["average_gross_margin"] > 0.50

    comps = comparison["companies"]
    assert len(comps) == 2
    alpha = next(c for c in comps if c["ticker"] == "ALPHA_AI")
    assert alpha["financial_performance"]["gross_margin"] == 0.745
    assert alpha["investment_thesis"]["conviction"] == "high_conviction"


def test_excel_financial_exporter_workbook_integrity():
    """Verify generation of institutional 6-tab Excel model and formula validity."""
    sample_data = {
        "company_name": "Alpha AI Systems",
        "ticker": "ALPHA_AI",
        "core_thesis": "Sovereign compute leadership with high software runtime lock-in.",
        "claims": [
            {"id": "c1", "role": "Auditor", "statement": "Gross margins audited at 74.5%", "src": "Form 10-K", "sha": "1234567890abcdef"}
        ]
    }

    excel_stream = ExcelFinancialExporter.generate_investigation_model(sample_data)
    assert excel_stream is not None

    # Load workbook back using openpyxl to verify sheet names and formatting
    wb = load_workbook(excel_stream)
    sheet_names = wb.sheetnames
    assert "Executive Summary" in sheet_names
    assert "Income Statement" in sheet_names
    assert "Balance Sheet" in sheet_names
    assert "Cash Flow" in sheet_names
    assert "DCF & Valuation" in sheet_names
    assert "Forensic Audit Trail" in sheet_names

    # Check formula in Income Statement Gross Profit
    ws_is = wb["Income Statement"]
    assert str(ws_is["B6"].value).startswith("=") # Live formula, no #VALUE!


def test_export_serialization_json_csv_jsonld(db_session, phase6_test_context):
    """Verify Full Provenance JSON, CSV tabular bundles, and schema.org JSON-LD."""
    db = db_session
    inv1_id = phase6_test_context["inv1_id"]

    # 1. Provenance JSON
    json_data = ExportSerializationService.export_full_provenance_json(inv1_id, db)
    assert json_data["investigation_id"] == inv1_id
    assert json_data["claims_count"] >= 1
    assert "investment_thesis" in json_data

    # 2. Tabular CSV
    csv_text = ExportSerializationService.export_tabular_csv(inv1_id, db)
    assert "=== MERIDIAN CLAIMS REGISTRY ===" in csv_text
    assert "Gross margins sustained above 74%" in csv_text

    # 3. Semantic JSON-LD
    jsonld = ExportSerializationService.export_semantic_jsonld(inv1_id, db)
    assert jsonld["@context"] == "https://schema.org"
    assert jsonld["@type"] == "FinancialProduct"
    assert "Alpha AI Systems" in jsonld["name"]


def test_run_comparison_service_diffs(db_session, phase6_test_context):
    """Verify run-to-run diff calculation (new claims, contradicted/shifted claims)."""
    db = db_session
    inv1_id = phase6_test_context["inv1_id"]
    inv2_id = phase6_test_context["inv2_id"]

    diff = RunComparisonService.compare_runs(run_a_id=inv1_id, run_b_id=inv2_id, db=db)
    assert diff["run_a"]["id"] == inv1_id
    assert diff["run_b"]["id"] == inv2_id

    # New claims in run B
    assert diff["delta_metrics"]["new_claims_count"] >= 1
    new_claim_stmts = [c["statement"] for c in diff["new_claims"]]
    assert any("Foreign export restrictions" in s for s in new_claim_stmts)

    # Shifted/confidence dropped claim
    assert diff["delta_metrics"]["contradicted_or_shifted_count"] >= 1
    shifted = diff["contradicted_or_shifted_claims"][0]
    assert shifted["confidence_delta"] < 0 # Dropped from 0.92 to 0.70


def test_phase6_api_endpoints(client, phase6_test_context):
    """Verify FastAPI integration routes for comparisons and multi-format exports."""
    c1_id = phase6_test_context["c1_id"]
    c2_id = phase6_test_context["c2_id"]
    inv1_id = phase6_test_context["inv1_id"]
    inv2_id = phase6_test_context["inv2_id"]

    # 1. Multi-company comparison route
    cmp_res = client.post("/api/v1/comparisons", json={"company_ids": [c1_id, c2_id]})
    assert cmp_res.status_code == 200
    cmp_data = cmp_res.json()
    assert cmp_data["compared_companies_count"] == 2

    # 2. Excel export route (.xlsx)
    xlsx_res = client.get(f"/api/v1/investigations/{inv1_id}/export/xlsx")
    assert xlsx_res.status_code == 200
    assert "spreadsheetml" in xlsx_res.headers["content-type"]
    assert len(xlsx_res.content) > 1000

    # 3. JSON export route
    json_res = client.get(f"/api/v1/investigations/{inv1_id}/export/json")
    assert json_res.status_code == 200
    assert json_res.json()["investigation_id"] == inv1_id

    # 4. CSV export route
    csv_res = client.get(f"/api/v1/investigations/{inv1_id}/export/csv")
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]

    # 5. JSON-LD export route
    jld_res = client.get(f"/api/v1/investigations/{inv1_id}/export/jsonld")
    assert jld_res.status_code == 200
    assert jld_res.json()["@type"] == "FinancialProduct"

    # 6. Run comparison route
    diff_res = client.get(f"/api/v1/investigations/{inv1_id}/runs/compare?run_a={inv1_id}&run_b={inv2_id}")
    assert diff_res.status_code == 200
    assert diff_res.json()["delta_metrics"]["new_claims_count"] >= 1

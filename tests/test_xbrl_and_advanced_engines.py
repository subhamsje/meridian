"""
MERIDIAN Production Hardening & Advanced Engines Verification Test Suite
Validates:
1. Advanced XBRL Financial Intelligence Engine (multi-statement extraction, deterministic ratios, balance sheet equation).
2. Advanced Autonomous Research Engine (dynamic research plan, isolated specialist evidence, coverage gap audit).
3. Intelligent Multi-Model Router (task routing policies, model selection, inference audit log).
4. New Export Endpoints (JSON and CSV export formatting).
"""

import pytest
from models import Organization, Company, Investigation, Claim, EvidenceItem
from xbrl_engine import AdvancedXBRLFinancialEngine, XBRLConceptMapper
from autonomous_research_engine import AdvancedAutonomousResearchEngine
from model_router import IntelligentModelRouter, TaskType

def test_xbrl_engine_financial_construction_and_ratios():
    """Verify that XBRL engine constructs normalized financial statements with deterministic ratios."""
    nvda_fin = AdvancedXBRLFinancialEngine.construct_normalized_financials("NVDA", "NVIDIA Corporation")
    
    assert nvda_fin["status"] in ["verified", "mirrored_or_sparse"]
    inc = nvda_fin["income_statement"]
    bal = nvda_fin["balance_sheet"]
    ratios = nvda_fin["ratios"]
    
    assert "revenue" in inc
    assert inc["revenue"]["value"] > 0
    assert "gross_margin_pct" in ratios
    assert 60.0 <= ratios["gross_margin_pct"]["value"] <= 85.0
    assert "free_cash_flow_m" in ratios
    assert ratios["free_cash_flow_m"]["value"] > 0
    
    # Check consistency checks
    checks = nvda_fin["consistency_checks"]
    assert len(checks) >= 1
    assert any(c["check_name"].startswith("Accounting Equation") for c in checks)

def test_autonomous_research_engine_plan_and_coverage():
    """Verify dynamic research planning and honest coverage auditing."""
    plan = AdvancedAutonomousResearchEngine.generate_research_plan(
        company_name="Anthropic PBC",
        sector="Frontier AI & Large Language Models",
        user_objective="Analyze compute expenditure sustainability"
    )
    
    assert plan["entity"] == "Anthropic PBC"
    assert len(plan["assignments"]) >= 3
    roles = [a["specialist_role"] for a in plan["assignments"]]
    assert len(roles) == len(set(roles)), "Specialist roles must be non-overlapping"
    
    # Simulate gathered evidence and audit coverage
    mock_evidence = [
        {"dimension": "financial_integrity", "source_tier": "primary_regulatory", "extracted_passage": "Audited convertible note filings."},
        {"dimension": "technology_and_ip", "source_tier": "technical_filings", "extracted_passage": "Constitutional AI paper disclosures."}
    ]
    coverage = AdvancedAutonomousResearchEngine.audit_research_coverage("Anthropic PBC", mock_evidence)
    
    assert 0.0 <= coverage.overall_coverage_pct <= 100.0
    assert coverage.overall_coverage_pct < 100.0, "Coverage must honestly reflect gaps"
    assert len(coverage.unresolved_gaps) > 0

def test_intelligent_model_router_policies_and_audit():
    """Verify task-specific routing selection and inference logging."""
    route_entity = IntelligentModelRouter.select_route(TaskType.ENTITY_RESOLUTION)
    assert route_entity["task_type"] == "entity_resolution"
    assert route_entity["temperature"] == 0.0
    
    route_debate = IntelligentModelRouter.select_route(TaskType.DEBATE_CHALLENGE)
    assert route_debate["task_type"] == "debate_challenge"
    assert route_debate["temperature"] > 0.0
    
    # Test inference logging
    log_entry = IntelligentModelRouter.log_inference(
        investigation_id="test-inv-001",
        task_type="adjudication",
        agent_role="Judicial Adjudicator",
        model_identifier="claude-3-5-sonnet-20241022",
        provider="anthropic",
        prompt_text="Evaluate conflicting revenue evidence",
        input_tokens=1500,
        output_tokens=300,
        latency_ms=1200
    )
    
    assert log_entry.total_tokens == 1800
    assert log_entry.estimated_cost_usd > 0
    assert len(IntelligentModelRouter.get_audit_trail("test-inv-001")) >= 1

def test_export_endpoints(client, db_session):
    """Verify JSON and CSV export endpoints return 200 with structured content."""
    import uuid
    unique_suffix = str(uuid.uuid4())[:8]
    org = Organization(name=f"Audit Org {unique_suffix}", slug=f"audit-org-{unique_suffix}")
    db_session.add(org)
    comp = Company(name=f"Export Corp {unique_suffix}", ticker=f"EXP{unique_suffix[:4]}")
    db_session.add(comp)
    db_session.flush()
    
    inv = Investigation(organization_id=org.id, company_id=comp.id, title="Export Test")
    db_session.add(inv)
    db_session.flush()
    
    # Add sample claim linked to the investigation with required proposing_specialist_id
    clm = Claim(
        investigation_id=inv.id,
        proposing_specialist_id="forensic_auditor",
        category="financial_performance",
        statement="Export Corp gross margin verified at 72.4%",
        confidence=0.92,
        materiality="critical",
        status="verified"
    )
    db_session.add(clm)
    db_session.commit()

    # JSON Export
    resp_json = client.get(f"/api/v1/investigations/{inv.id}/export/json")
    assert resp_json.status_code == 200
    data = resp_json.json()
    assert data["investigation_id"] == inv.id
    assert "claims" in data
    assert "evidence" in data
    assert len(data["claims"]) == 1

    # CSV Export
    resp_csv = client.get(f"/api/v1/investigations/{inv.id}/export/csv")
    assert resp_csv.status_code == 200
    assert "text/csv" in resp_csv.headers["content-type"]
    assert "Claim ID" in resp_csv.text
    assert f"Export Corp {unique_suffix}" in resp_csv.text

    # Markdown Export
    resp_md = client.get(f"/api/v1/investigations/{inv.id}/export/markdown")
    assert resp_md.status_code == 200
    assert "text/markdown" in resp_md.headers["content-type"]
    assert "MERIDIAN INSTITUTIONAL MEMORANDUM" in resp_md.text
    assert "AUDITED PROVENANCE LEDGER" in resp_md.text

    # Checkpoint Resume
    resp_resume = client.get(f"/api/v1/investigations/{inv.id}/checkpoint/resume")
    assert resp_resume.status_code == 200
    assert resp_resume.json()["investigation_id"] == inv.id
    assert resp_resume.json()["claims_preserved_count"] == 1

def test_hybrid_search_rrf_engine():
    """Verify BM25 + Dense RRF hybrid search and top-k reranking."""
    from hybrid_search_engine import HybridSearchEngine
    corpus = [
        {"id": "doc_1", "title": "SEC 10-K Item 1A", "text": "TSMC wafer packaging lead times and supply chain constraints create material risk to product revenue.", "category": "sec_filing"},
        {"id": "doc_2", "title": "Earnings Call Transcript", "text": "Blackwell enterprise adoption is pacing ahead of expectations across tier 1 hyperscalers.", "category": "transcript"},
        {"id": "doc_3", "title": "Export Controls Rule", "text": "Department of Commerce BIS export controls restrict high performance compute accelerator density.", "category": "regulatory"}
    ]
    results = HybridSearchEngine.hybrid_search("TSMC packaging revenue risk", corpus, top_k=2)
    assert len(results) == 2
    assert results[0].chunk_id == "doc_1"
    assert results[0].bm25_score > 0
    assert results[0].rrf_score > 0
    assert results[0].rank == 1

def test_new_api_routes(client):
    """Verify /xbrl, /research/plan, and /inference/routes endpoints."""
    # XBRL
    r_xbrl = client.get("/api/v1/companies/NVDA/xbrl")
    assert r_xbrl.status_code == 200
    assert "income_statement" in r_xbrl.json()
    
    # Research Plan
    r_plan = client.get("/api/v1/research/plan?company=Palantir&ticker=PLTR")
    assert r_plan.status_code == 200
    assert "assignments" in r_plan.json()
    
    # Inference Routes
    r_routes = client.get("/api/v1/inference/routes")
    assert r_routes.status_code == 200
    assert "routes" in r_routes.json()

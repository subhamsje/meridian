"""
MERIDIAN Phase 4 Verification Test Suite: Advanced Retrieval, PDF Extraction & Web Ingestion

Tests:
1. Headless Browser Scraper: Clean text extraction, fallback handling, and cryptographic hashing.
2. PDF Document & Financial Table Parser: Multi-page document extraction, structured table JSON preservation.
3. Hybrid BM25 + Dense Search Engine: RRF score fusion, source tier reliability weighting.
4. Research Gap Detector: Audit of 12 corporate dimensions, gap isolation, active expansion query generation.
5. End-to-end API endpoints for gap detection and hybrid search.
"""

import os
import sys
import uuid
import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from main import app
from database import SessionLocal
from models import Organization, Company, Investigation, EvidenceItem, Source
from headless_browser_scraper import HeadlessBrowserScraper
from pdf_intelligence_parser import PDFIntelligenceParser
from hybrid_retrieval_engine import HybridRetrievalEngine
from research_gap_detector import ResearchGapDetector

client = TestClient(app)


def test_headless_browser_scraper_html_extraction():
    """Verify clean text extraction, cryptographic fingerprinting, and fallback scraping."""
    raw_html = """
    <!DOCTYPE html>
    <html>
      <head><title>Palantir Defense IR Portal</title></head>
      <body>
        <nav><a href="/home">Home</a></nav>
        <h1>FY2025 Third Quarter Financial Results</h1>
        <p>Commercial revenue expanded 54% year-over-year to $412M.</p>
        <p>Government revenue grew 40% driven by DoD AIP deployments.</p>
        <footer>Confidential & Proprietary</footer>
      </body>
    </html>
    """
    clean = HeadlessBrowserScraper.extract_clean_text(raw_html)
    assert "FY2025 Third Quarter Financial Results" in clean
    assert "Commercial revenue expanded 54%" in clean
    assert "Home" not in clean # nav stripped
    assert "Confidential & Proprietary" not in clean # footer stripped

    # Test fallback scraping
    result = HeadlessBrowserScraper.scrape_url("https://example.com", prefer_browser=False)
    assert result["status"] in ["success", "degraded"]
    assert "content_hash" in result
    assert len(result["content_hash"]) == 64 # SHA-256


def test_pdf_intelligence_parser_and_table_extraction():
    """Verify PDF creation, multi-page parsing, and structured financial table recovery."""
    from fpdf import FPDF

    # Generate an in-memory synthetic PDF with text and a financial table
    pdf = FPDF()
    pdf.add_page()
    pdf.set_font("Helvetica", size=12)
    pdf.cell(200, 10, text="MERIDIAN CAPITAL PARTNERS - DEFENSE TECH AUDIT", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(200, 10, text="ITEM 1. BUSINESS OVERVIEW", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(200, 10, text="Subject entity provides tactical sensor networking systems.", new_x="LMARGIN", new_y="NEXT")
    
    # Financial table rows
    pdf.cell(200, 10, text="Segment    Revenue_2024    Revenue_2025    Operating_Margin", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(200, 10, text="Tactical_Sensors    $120.5M    $185.2M    24.5%", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(200, 10, text="Cyber_Electronic    $85.0M    $112.4M    18.2%", new_x="LMARGIN", new_y="NEXT")
    pdf.cell(200, 10, text="Autonomous_Drones    $45.2M    $94.0M    12.0%", new_x="LMARGIN", new_y="NEXT")

    pdf_bytes = bytes(pdf.output())

    parsed = PDFIntelligenceParser.parse_pdf_bytes(pdf_bytes, document_name="defense_audit.pdf")
    assert parsed["document_name"] == "defense_audit.pdf"
    assert parsed["total_pages"] >= 1
    assert len(parsed["checksum_sha256"]) == 64
    assert len(parsed["chunks"]) >= 1

    # Verify structured tables detected
    assert len(parsed["tables"]) >= 1
    table = parsed["tables"][0]
    assert table["row_count"] >= 3
    # Check that numeric data was preserved
    raw_flattened = str(table["data"])
    assert "$120.5M" in raw_flattened or "$185.2M" in raw_flattened


def test_hybrid_bm25_dense_search_and_rrf_weighting():
    """Verify BM25 + dense hybrid search ranking and source tier weighting."""
    docs = [
        {
            "id": "doc1",
            "content": "Form 10-K Item 1A: The company faces customer concentration risks with 34% of revenue from the US Navy.",
            "source_tier": "sec_edgar"
        },
        {
            "id": "doc2",
            "content": "Press release: The firm announced a strategic partnership with commercial logistics providers.",
            "source_tier": "tier_1_financial_press"
        },
        {
            "id": "doc3",
            "content": "Tech blog rumor: Speculation regarding new GPU hardware accelerators for tactical field operations.",
            "source_tier": "blog"
        },
        {
            "id": "doc4",
            "content": "Item 7 Management Discussion: Liquid cash reserves totaled $245M under revolving debt credit facilities.",
            "source_tier": "primary_regulatory"
        }
    ]

    engine = HybridRetrievalEngine(docs)

    # 1. Exact regulatory phrase query
    results = engine.hybrid_search("US Navy customer concentration Item 1A", top_k=2)
    assert len(results) >= 1
    top_doc = results[0]["document"]
    assert top_doc["id"] == "doc1"
    assert results[0]["source_weight"] >= 1.0 # Tier-1 regulatory weight

    # 2. General liquidity query
    results_liq = engine.hybrid_search("cash reserves revolving credit facility", top_k=2)
    assert results_liq[0]["document"]["id"] == "doc4"


def test_research_gap_detection_and_active_expansion():
    """Verify scanning across 12 dimensions, gap identification, and query expansion."""
    company = "AeroShield Systems"
    evidence = [
        "AeroShield Systems derives revenue from SaaS subscription defense software and tactical licenses.",
        "Operating margin in the avionics segment reached 28.5% with positive unit economics.",
        "Management issued FY2026 guidance forecasting 32% annual revenue expansion."
    ]

    report = ResearchGapDetector.evaluate_investigation_evidence(
        company_name=company,
        evidence_passages=evidence
    )

    assert report.company_name == company
    assert report.overall_maturity_score < 1.0 # Should NOT claim 100% maturity when dimensions are missing
    assert report.unresolved_gaps_count > 0

    # Supply chain or customer concentration should be identified as gaps
    unresolved_str = " ".join(report.unresolved_gaps)
    assert "Customer Concentration" in unresolved_str or "Supply Chain" in unresolved_str

    # Verify active expansion queries generated
    assert len(report.active_expansion_queries) >= 2
    assert any(company in q for q in report.active_expansion_queries)


def test_api_gap_evaluation_and_hybrid_search_routes(client, db_session):
    """Verify FastAPI integration routes for hybrid search and gap auditing."""
    db = db_session

    org = db.query(Organization).filter(Organization.slug == "retrieval-test-org").first()
    if not org:
        org = Organization(name="Retrieval Test Org", slug="retrieval-test-org", tier="institutional")
        db.add(org)
        db.commit()
        db.refresh(org)

    company = db.query(Company).filter(Company.ticker == "RAG_TECH").first()
    if not company:
        company = Company(name="RAG Defense Technologies", ticker="RAG_TECH", sector="Autonomous AI", company_type="public")
        db.add(company)
        db.commit()
        db.refresh(company)

    inv = db.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not inv:
        inv = Investigation(
            organization_id=org.id,
            company_id=company.id,
            title="Advanced RAG Ingestion Investigation",
            status="in_progress"
        )
        db.add(inv)
        db.commit()
        db.refresh(inv)

    src = Source(
        organization_id=org.id,
        title="SEC Form 10-K Statutory Ingestion",
        publisher="SEC EDGAR",
        url="https://sec.gov/edgar/rag_tech_10k",
        reliability_score=0.99
    )
    db.add(src)
    db.flush()

    ev = EvidenceItem(
        investigation_id=inv.id,
        source_id=src.id,
        location_reference="Item 1A (Risk Factors)",
        extracted_passage="Top 2 defense primes represent 62% of gross contract billings in FY2025.",
        reliability_assessment="Verified Audited Primary (99%)"
    )
    db.add(ev)
    db.commit()

    # 1. Test hybrid search endpoint
    search_res = client.post(
        f"/api/v1/investigations/{inv.id}/research/hybrid-search",
        json={"query": "top 2 defense primes contract billings", "top_k": 3}
    )
    assert search_res.status_code == 200
    search_data = search_res.json()
    assert len(search_data["results"]) >= 1
    assert "62% of gross contract billings" in search_data["results"][0]["document"]["content"]

    # 2. Test gap evaluation endpoint
    gaps_res = client.post(f"/api/v1/investigations/{inv.id}/research/gaps")
    assert gaps_res.status_code == 200
    gaps_data = gaps_res.json()
    assert gaps_data["company_name"] == "RAG Defense Technologies"
    assert gaps_data["overall_maturity_score"] <= 1.0
    assert len(gaps_data["dimensions"]) == 12

"""
Unit and Integration Tests for SEC EDGAR Surveillance Daemon & Thesis Invalidation
(tests/test_sec_surveillance_and_invalidation.py)
"""

import os
import sys
import pytest
from datetime import datetime
from fastapi.testclient import TestClient

# Ensure apps/api is in Python path for test execution
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "apps", "api"))

from database import SessionLocal, init_db
from main import app
from models import Company, Organization, User, Investigation, InvestigationEvent
from extended_models import (
    CompanyWatchlist, MonitoringEvent, EarlyWarningAlert,
    InvestmentThesis, InvestmentThesisVersion
)
from sec_surveillance_daemon import SECSurveillanceDaemon
from thesis_invalidation_evaluator import ThesisInvalidationEvaluator


@pytest.fixture(scope="module")
def client():
    init_db()
    return TestClient(app)


@pytest.fixture
def db_session():
    init_db()
    session = SessionLocal()
    yield session
    session.close()


def test_sec_surveillance_daemon_mocked_feed(db_session):
    """
    Verifies that SECSurveillanceDaemon parses simulated SEC EDGAR submissions,
    correctly extracts 8-K / 10-Q filings, computes SHA-256 hashes, and avoids duplicate ingestion.
    """
    daemon = SECSurveillanceDaemon(poll_interval=3600)

    # 1. Ensure test organization and company exist
    org = db_session.query(Organization).first()
    if not org:
        org = Organization(id="test-org-surv-1", name="Test Institutional Capital", slug="test-surv")
        db_session.add(org)
        db_session.commit()

    company = db_session.query(Company).filter(Company.ticker == "SURV_NVDA").first()
    if not company:
        company = Company(
            id="comp-surv-nvda-1",
            name="NVIDIA Corporation Surveillance Test",
            ticker="SURV_NVDA",
            company_type="public",
            description="Semiconductor and AI compute hardware manufacturer"
        )
        db_session.add(company)
        db_session.commit()

    # 2. Mock SEC EDGAR submission payload
    mock_feed = {
        "cik": "0001045810",
        "filings": {
            "recent": {
                "accessionNumber": [
                    "0001045810-26-000088",
                    "0001045810-26-000099"
                ],
                "filingDate": [
                    "2026-11-20",
                    "2026-11-25"
                ],
                "form": [
                    "8-K",
                    "10-Q"
                ],
                "primaryDocument": [
                    "nvda-20261120.htm",
                    "nvda-20261125_10q.htm"
                ],
                "items": [
                    "2.02",
                    ""
                ],
                "primaryDocDescription": [
                    "Item 2.02 Results of Operations and Financial Condition",
                    "Quarterly Report for the Period Ended October 31, 2026"
                ]
            }
        }
    }

    # 3. Poll filings with feed override
    events = daemon.poll_company_filings(company=company, db=db_session, feed_override=mock_feed)
    assert len(events) == 2
    
    # Verify SHA-256 fingerprints exist and are 64 characters
    for ev in events:
        assert ev.sha256_hash is not None
        assert len(ev.sha256_hash) == 64
        assert ev.company_id == company.id

    # 4. Idempotency test: Re-polling the same feed should not create duplicate records
    repolled_events = daemon.poll_company_filings(company=company, db=db_session, feed_override=mock_feed)
    assert len(repolled_events) == 2
    # The IDs returned should match existing ingested records
    assert repolled_events[0].id == events[0].id
    assert repolled_events[1].id == events[1].id


def test_thesis_invalidation_trigger_breach_and_versioning(db_session):
    """
    Verifies that an injected Form 8-K disclosure containing margin degradation triggers
    an invalidation condition, marks the trigger as breached, creates an alert, and bumps thesis to v2.
    """
    org = db_session.query(Organization).first()
    company = db_session.query(Company).filter(Company.ticker == "BREACH_CORP").first()
    if not company:
        company = Company(
            id="comp-breach-test-1",
            name="Breach Corp",
            ticker="BREACH_CORP",
            company_type="public",
            description="Hardware manufacturer with vulnerable margin structure"
        )
        db_session.add(company)
        db_session.commit()

    # Create associated investigation
    inv = db_session.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not inv:
        inv = Investigation(
            id="inv-breach-test-1",
            organization_id=org.id,
            company_id=company.id,
            title="Institutional Thesis Audit for Breach Corp",
            status="completed"
        )
        db_session.add(inv)
        db_session.commit()

    # Enroll company in watchlist
    watchlist = db_session.query(CompanyWatchlist).filter(CompanyWatchlist.company_id == company.id).first()
    if not watchlist:
        watchlist = CompanyWatchlist(
            id="watch-breach-1",
            organization_id=org.id,
            company_id=company.id,
            monitoring_scope=["sec_filings", "margin_disclosures"],
            is_active=True
        )
        db_session.add(watchlist)
        db_session.commit()

    # Create InvestmentThesis with falsifiable triggers
    thesis = db_session.query(InvestmentThesis).filter(InvestmentThesis.company_id == company.id).first()
    if not thesis:
        thesis = InvestmentThesis(
            id="thesis-breach-1",
            company_id=company.id,
            investigation_id=inv.id,
            thesis_title="Structural Margin Dominance Thesis",
            core_thesis="Company will sustain 75%+ gross margins over a 3-year horizon.",
            conviction_status="high_conviction",
            invalidation_score=0.15,
            key_assumptions=["Hyperscalers maintain demand", "Wafer costs remain stable"],
            invalidation_triggers=[
                {
                    "trigger": "Gross margin compression below 68% due to yield defects",
                    "status": "safe",
                    "threshold": "<68%"
                },
                {
                    "trigger": "Regulatory sanctions from export controls",
                    "status": "safe",
                    "threshold": "BIS entity listing"
                }
            ]
        )
        db_session.add(thesis)
        db_session.commit()

    # Clean up any pre-existing event with this hash or id
    db_session.query(MonitoringEvent).filter(
        (MonitoringEvent.id == "ev-adverse-8k-1") | 
        (MonitoringEvent.sha256_hash == "test_sha256_breach_0000000000000000000000000000000000000000000000001")
    ).delete()
    db_session.commit()

    # Create MonitoringEvent simulating adverse 8-K
    event = MonitoringEvent(
        id="ev-adverse-8k-1",
        company_id=company.id,
        watchlist_id=watchlist.id,
        event_type="sec_filing",
        filing_type="8-K",
        headline="SEC Form 8-K [Item 2.02]: Company reports gross margin drop to 61% and severe cost inflation.",
        source_url="https://www.sec.gov/Archives/edgar/data/test/breach.htm",
        raw_payload={"item": "2.02", "disclosure": "gross margin contract to 61% due to packaging cost inflation"},
        sha256_hash="test_sha256_breach_0000000000000000000000000000000000000000000000001",
        processed=False,
        timestamp=datetime.utcnow()
    )
    db_session.add(event)
    db_session.commit()

    # Evaluate event against theses
    evaluations = ThesisInvalidationEvaluator.evaluate_event_against_theses(event=event, db=db_session)
    assert len(evaluations) > 0
    eval_res = evaluations[0]

    assert eval_res["thesis_id"] == thesis.id
    assert eval_res["new_conviction"] in ["weakened", "invalidated"]
    assert eval_res["invalidation_score"] > 0.50

    # Refresh thesis from DB
    db_session.refresh(thesis)
    # Check trigger status updated to breached
    triggers = thesis.invalidation_triggers
    assert any(t.get("status") == "breached" for t in triggers)

    # Check that thesis version 2 was generated
    versions = db_session.query(InvestmentThesisVersion).filter(
        InvestmentThesisVersion.thesis_id == thesis.id
    ).all()
    assert len(versions) >= 2
    v2 = [v for v in versions if v.version_number == 2][0]
    assert "breach" in v2.change_reason.lower() or "trigger" in v2.change_reason.lower()

    # Check alert was generated
    alerts = db_session.query(EarlyWarningAlert).filter(EarlyWarningAlert.company_id == company.id).all()
    assert len(alerts) > 0
    assert "THESIS BREACH" in alerts[0].alert_title

    # Check SSE InvestigationEvent was emitted
    sse_events = db_session.query(InvestigationEvent).filter(
        InvestigationEvent.investigation_id == inv.id,
        InvestigationEvent.event_type == "thesis.invalidation_breached"
    ).all()
    assert len(sse_events) > 0
    assert sse_events[0].payload["thesis_id"] == thesis.id


def test_surveillance_api_endpoints(client, db_session):
    """
    Verifies the new surveillance REST API endpoints:
    - GET /api/v1/surveillance/watchlist
    - POST /api/v1/surveillance/poll-now
    - GET /api/v1/surveillance/alerts
    """
    # 1. Watchlist
    resp_wl = client.get("/api/v1/surveillance/watchlist")
    assert resp_wl.status_code == 200
    wl_data = resp_wl.json()
    assert "watchlist" in wl_data
    assert "count" in wl_data

    # 2. Poll Now
    resp_poll = client.post("/api/v1/surveillance/poll-now")
    assert resp_poll.status_code == 200
    poll_data = resp_poll.json()
    assert poll_data["status"] == "success"
    assert "companies_monitored" in poll_data
    assert "events_ingested" in poll_data

    # 3. Alerts
    resp_alerts = client.get("/api/v1/surveillance/alerts")
    assert resp_alerts.status_code == 200
    alerts_data = resp_alerts.json()
    assert "alerts" in alerts_data
    assert "count" in alerts_data

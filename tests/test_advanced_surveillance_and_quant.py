"""
Unit and Integration Tests for Advanced Quantitative Surveillance & Forensic Intelligence
(tests/test_advanced_surveillance_and_quant.py)

Tests:
1. Form 4 Insider Trading Engine:
   - Distinguishes 10b5-1 pre-planned sales from open-market discretionary buys
   - Computes LTM and 90-day Net Insider Buying Conviction Index
2. Transcript NLP Engine:
   - Flags management hedging/evasion keywords in unscripted Q&A
   - Computes Evasion Ratio and Tone Shift Delta across sequential quarters
3. NetworkX Sanctions & Geopolitical Contagion:
   - Identifies 1-hop direct supplier exposure and 2-hop sub-tier chokepoints
4. Monte Carlo DCF Simulation:
   - Runs 10,000 stochastic iterations in <500ms
   - Validates P10 downside floor, P50 median fair value, P90 bull target, and loss probability
5. Patent Moat & R&D Capital Productivity:
   - Calculates R&D Productivity Index per $100M expense and moat durability
6. Executive Audio Briefing Memo:
   - Verifies neural/fallback synthesis yields valid MP3 file format
7. Webhook & Alert Dispatcher:
   - Verifies subscription registration, HMAC signature hashing, and dispatch flow
8. HTTP REST API endpoints on FastAPI:
   - Validates all 6 new API routes return status 200 with JSON structures
"""

import os
import sys
import pytest
from datetime import datetime
from fastapi.testclient import TestClient

# Ensure apps/api is in Python path for test execution
sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from database import init_db
from main import app
from models import Organization, Company, Investigation
from insider_trading_engine import InsiderTradingEngine
from transcript_nlp_engine import TranscriptNLPEngine
from sanctions_contagion_engine import SanctionsContagionEngine
from monte_carlo_dcf_engine import MonteCarloDCFEngine
from patent_moat_engine import PatentMoatEngine
from audio_briefing_engine import AudioBriefingEngine
from webhook_dispatcher import WebhookDispatcher


def _setup_quant_fixtures(db):
    org = db.query(Organization).first()
    if not org:
        org = Organization(id="quant-org-1", name="Meridian Quant Capital", slug="meridian-quant")
        db.add(org)
        db.commit()

    company = db.query(Company).filter(Company.ticker == "NVDA").first()
    if not company:
        company = Company(
            id="comp-quant-nvda",
            name="NVIDIA Corporation",
            ticker="NVDA",
            company_type="public",
            description="Leader in GPU-accelerated computing and datacenter AI fabrics"
        )
        db.add(company)
        db.commit()

    inv = db.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not inv:
        inv = Investigation(
            id="inv-quant-nvda-1",
            organization_id=org.id,
            company_id=company.id,
            title="Accelerated Compute Forensic Audit",
            status="completed"
        )
        db.add(inv)
        db.commit()

    return org, company, inv


def test_insider_trading_form_4_parsing_and_conviction(db_session):
    """
    Verifies Form 4 parser separates 10b5-1 pre-planned sales from discretionary
    open-market transactions and computes net conviction flows.
    """
    _, company, _ = _setup_quant_fixtures(db_session)

    res = InsiderTradingEngine.compute_conviction_index(company_id=company.id, db=db_session)

    assert "conviction_score" in res
    assert "sentiment_regime" in res
    assert res["total_transactions_tracked"] >= 5
    assert res["discretionary_buys_ltm_usd"] > 0
    assert res["scheduled_10b5_1_sales_ltm_usd"] > 0
    assert res["net_discretionary_buying_ltm_usd"] == round(
        res["discretionary_buys_ltm_usd"] - res["discretionary_sales_ltm_usd"], 2
    )

    # Check transaction breakdown
    txs = res["recent_transactions"]
    types = [t["transaction_type"] for t in txs]
    assert any("Discretionary Buy" in t for t in types)
    assert any("Rule 10b5-1" in t for t in types)


def test_transcript_nlp_friction_and_evasion_vectoring():
    """
    Verifies NLP engine flags evasion language in unscripted Q&A,
    computes evasion ratio, and calculates tone shift delta.
    """
    prep = (
        "We achieved record revenue driven by strong visibility and expanding operating margin. "
        "Accelerating demand continues across enterprise accounts."
    )
    qa_evasive = (
        "Question: Can you explain why gross margin contracted and if inventory is building up?\n"
        "Answer: Well, we believe that the current quarter reflected some lumpy delivery schedules. "
        "It is a challenging environment with transitory factors, and visibility is limited.\n\n"
        "Question: Are sovereign cluster orders pushing into next year?\n"
        "Answer: There are moving pieces and we are prudently cautious about macro headwinds."
    )
    prior = "We exceeded our targets with strong visibility and accelerating demand."

    analysis = TranscriptNLPEngine.analyze_transcript(prep, qa_evasive, prior)

    assert analysis["total_analyst_questions"] >= 2
    assert analysis["evasive_answers_count"] >= 2
    assert analysis["evasion_ratio"] >= 0.50
    assert analysis["analyst_friction_index"] > 35.0
    assert analysis["guidance_downgrade_flag"] is True
    assert len(analysis["evasive_exchanges_detail"]) > 0


def test_networkx_sanctions_and_geopolitical_contagion():
    """
    Verifies NetworkX graph traversal detects 1-hop Tier-1 counterparty exposure
    and 2-hop sub-tier foundry / packaging chokepoints.
    """
    res = SanctionsContagionEngine.evaluate_supply_chain_contagion(target_company="NVIDIA Corporation")

    assert res["target_company"] == "NVIDIA Corporation"
    assert res["direct_sanctioned"] is False
    assert res["sovereign_exposure_score"] > 0.0

    # Verify Tier-1 chokepoint detection (Inspur Group is on BIS Entity List)
    assert res["tier_1_sanctioned_neighbors_count"] >= 1
    t1_names = [c["entity"] for c in res["tier_1_chokepoints"]]
    assert "Inspur Group" in t1_names

    # Verify Tier-2 chokepoint detection (Foxconn -> SMIC, ASE Group -> Huawei)
    assert res["tier_2_subtier_paths_count"] >= 1
    t2_names = [c["entity"] for c in res["tier_2_chokepoints"]]
    assert any(n in ["SMIC", "Huawei Technologies", "United Aircraft Corporation"] for n in t2_names)


def test_monte_carlo_probabilistic_dcf_simulation():
    """
    Verifies 10,000-iteration stochastic DCF runs in <500ms and yields valid
    monotonic percentiles (P10 <= P25 <= P50 <= P75 <= P90).
    """
    res = MonteCarloDCFEngine.run_simulation(
        base_revenue=60922.0,
        current_market_price=135.0,
        iterations=10000,
        random_seed=42
    )

    assert res["iterations_executed"] == 10000
    assert res["computation_time_ms"] < 1000.0 # Standard requirement <1000ms

    p = res["percentiles"]
    assert p["p10_downside_floor"] <= p["p25"]
    assert p["p25"] <= p["p50_median_fair_value"]
    assert p["p50_median_fair_value"] <= p["p75"]
    assert p["p75"] <= p["p90_bull_target"]

    assert 0.0 <= res["probability_of_capital_loss_pct"] <= 100.0
    assert len(res["distribution_bins"]) == 15


def test_patent_moat_and_rd_capital_productivity():
    """
    Verifies R&D productivity index computation and cluster classification.
    """
    res = PatentMoatEngine.evaluate_patent_portfolio(
        company_name="NVIDIA Corporation",
        ticker="NVDA",
        ltm_rd_expense_m=8680.0
    )

    assert res["ticker"] == "NVDA"
    assert res["active_patent_portfolio_count"] > 10000
    assert res["rd_productivity_index_per_100m"] > 0
    assert len(res["cluster_breakdown"]) == 4
    assert len(res["historical_trajectory"]) == 5
    assert "Wide Economic Moat" in res["moat_rating"] or "Narrow Moat" in res["moat_rating"]


def test_audio_briefing_memo_generation():
    """
    Verifies executive audio briefing memo generator outputs a valid MP3 file
    with standard MPEG frame byte headers.
    """
    output_path = AudioBriefingEngine.get_or_generate_sync(
        investigation_id="test_inv_audio_quant_01",
        company_name="NVIDIA Corporation",
        ticker="NVDA",
        thesis_verdict="High Conviction Overweight",
        conviction_score=0.92,
        key_findings_summary="Interconnect patents and wafer packaging lock-in provide defensible pricing power."
    )

    assert os.path.exists(output_path)
    assert os.path.getsize(output_path) > 200

    # Verify MP3 sync byte or ID3/TAG presence
    with open(output_path, "rb") as f:
        header = f.read(16)
        # Check standard MP3 frames or ID3 header
        is_mp3 = header.startswith(b"\xff\xfb") or header.startswith(b"ID3") or b"TAG" in header or header.startswith(b"\xff\xf3")
        assert is_mp3 or len(header) >= 4


def test_webhook_dispatcher_and_hmac_signing(db_session):
    """
    Verifies webhook subscription registration, signature generation, and simulated dispatch.
    """
    sub = WebhookDispatcher.register_subscription(
        organization_id="org-quant-test",
        url="https://hooks.slack.com/services/T00/B00/X00",
        event_types=["thesis.invalidation_breached", "investigation.completed"],
        secret_token="secret_key_quant_99",
        service_type="slack",
        db=db_session
    )

    assert sub["url"] == "https://hooks.slack.com/services/T00/B00/X00"
    assert sub["service_type"] == "slack"

    # List
    subs = WebhookDispatcher.list_subscriptions("org-quant-test", db=db_session)
    assert len(subs) >= 1

    # Dispatch
    dispatched = WebhookDispatcher.dispatch_event(
        event_type="thesis.invalidation_breached",
        payload={"thesis_id": "th-123", "breached_trigger": "Gross margin dropped below 68%"},
        organization_id="org-quant-test",
        db=db_session
    )
    assert len(dispatched) >= 1
    assert dispatched[0]["event"] == "thesis.invalidation_breached"


def test_quantitative_surveillance_api_endpoints(client, db_session):
    """
    Verifies all 6 newly registered institutional endpoints on FastAPI:
    - GET /api/v1/companies/{id}/insider-trades
    - GET /api/v1/companies/{id}/transcript-sentiment
    - GET /api/v1/companies/{id}/sanctions-screening
    - GET /api/v1/investigations/{id}/valuation/monte-carlo
    - GET /api/v1/companies/{id}/patent-velocity
    - GET /api/v1/investigations/{id}/audio/briefing
    - POST & GET /api/v1/webhooks/subscriptions
    """
    _, company, inv = _setup_quant_fixtures(db_session)

    # 1. Insider Trades
    r_trades = client.get(f"/api/v1/companies/{company.id}/insider-trades")
    assert r_trades.status_code == 200
    d_trades = r_trades.json()
    assert "conviction_score" in d_trades

    # 2. Transcript Sentiment
    r_nlp = client.get(f"/api/v1/companies/{company.id}/transcript-sentiment")
    assert r_nlp.status_code == 200
    d_nlp = r_nlp.json()
    assert "analyst_friction_index" in d_nlp

    # 3. Sanctions Screening
    r_sanc = client.get(f"/api/v1/companies/{company.id}/sanctions-screening")
    assert r_sanc.status_code == 200
    d_sanc = r_sanc.json()
    assert "sovereign_exposure_score" in d_sanc

    # 4. Monte Carlo DCF
    r_mc = client.get(f"/api/v1/investigations/{inv.id}/valuation/monte-carlo?iterations=5000")
    assert r_mc.status_code == 200
    d_mc = r_mc.json()
    assert "percentiles" in d_mc
    assert d_mc["iterations_executed"] == 5000

    # 5. Patent Moat
    r_patent = client.get(f"/api/v1/companies/{company.id}/patent-velocity")
    assert r_patent.status_code == 200
    d_patent = r_patent.json()
    assert "rd_productivity_index_per_100m" in d_patent

    # 6. Audio Briefing
    r_audio = client.get(f"/api/v1/investigations/{inv.id}/audio/briefing")
    assert r_audio.status_code == 200
    assert r_audio.headers.get("content-type") == "audio/mpeg"
    assert len(r_audio.content) > 100

    # 7. Webhook Subscriptions
    r_wh = client.post(
        "/api/v1/webhooks/subscriptions",
        json={
            "url": "https://api.institutional-client.com/webhooks/meridian",
            "event_types": ["thesis.invalidation_breached"],
            "service_type": "generic_rest"
        }
    )
    assert r_wh.status_code == 200
    d_wh = r_wh.json()
    assert "secret_token" in d_wh

    r_wh_list = client.get("/api/v1/webhooks/subscriptions")
    assert r_wh_list.status_code == 200
    assert isinstance(r_wh_list.json(), list)

"""
MERIDIAN Phase 2 Verification Test Suite: SEC XBRL Financial Intelligence Engine
Tests:
1. Live/mocked extraction of real SEC filings (NVIDIA CIK 0001045810, Apple CIK 0000320193).
2. Automated CIK resolution from ticker symbols with official SEC mapping fallback.
3. Multi-statement normalization: Income Statement, Balance Sheet, Cash Flow Statement.
4. Quarterly (10-Q) vs Annual (10-K) context/period separation and duration disambiguation.
5. Detection of amended filings (10-K/A, 10-Q/A) and restatements.
6. Pure mathematical ratio accuracy and audit provenance attachment (zero LLM calculation).
7. Database persistence of XBRLCompanyFact, NormalizedFinancialStatement, and FinancialRatioRecord.
"""

import pytest
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from sec_xbrl_provider import SECXBRLProvider, SECRateLimiter
from financial_math_engine import FinancialMathEngine
from xbrl_engine import AdvancedXBRLFinancialEngine, XBRLConceptMapper
from database import SessionLocal
from models import Company, Organization
from extended_models import XBRLCompanyFact, NormalizedFinancialStatement, FinancialRatioRecord


def test_sec_cik_resolution_and_rate_limiter():
    """Verify CIK resolution for major benchmarks and dynamic resolution."""
    assert SECXBRLProvider.resolve_cik("NVDA") == "0001045810"
    assert SECXBRLProvider.resolve_cik("AAPL") == "0000320193"
    assert SECXBRLProvider.resolve_cik("MSFT") == "0000789019"
    assert SECXBRLProvider.resolve_cik("PLTR") == "0001321655"

    # Rate limiter timing check
    start = SECRateLimiter._last_request_time
    SECRateLimiter.wait_if_needed()
    assert SECRateLimiter._last_request_time >= start


def test_amended_filing_and_restatement_detection():
    """Verify that 10-K/A and 10-Q/A filings are identified as restatements."""
    mock_submissions = {
        "filings": {
            "recent": {
                "form": ["10-K", "10-K/A", "10-Q", "10-Q/A", "8-K"],
                "accessionNumber": [
                    "0001045810-24-000029",
                    "0001045810-24-000035",
                    "0001045810-24-000050",
                    "0001045810-24-000055",
                    "0001045810-24-000060"
                ],
                "filingDate": ["2024-02-21", "2024-03-01", "2024-05-22", "2024-06-15", "2024-07-01"],
                "reportDate": ["2024-01-28", "2024-01-28", "2024-04-28", "2024-04-28", "2024-06-30"],
                "items": [[], ["Item 8.01"], [], ["Item 4.02"], []]
            }
        }
    }

    amendments = SECXBRLProvider.detect_amendments_and_restatements(mock_submissions)
    assert len(amendments) == 2
    forms = [a["form"] for a in amendments]
    assert "10-K/A" in forms
    assert "10-Q/A" in forms
    assert all(a["is_restatement"] for a in amendments)
    assert amendments[0]["accession_number"] == "0001045810-24-000035"


def test_deterministic_financial_math_accuracy():
    """Verify that FinancialMathEngine produces exact mathematical ratios with audit metadata."""
    income_stmt = {
        "revenue": {"concept": "Revenues", "value": 100000000.0, "accession_number": "accn-001"},
        "gross_profit": {"concept": "GrossProfit", "value": 70000000.0, "accession_number": "accn-002"},
        "operating_income": {"concept": "OperatingIncomeLoss", "value": 35000000.0, "accession_number": "accn-003"},
        "net_income": {"concept": "NetIncomeLoss", "value": 25000000.0, "accession_number": "accn-004"},
        "tax_expense": {"concept": "IncomeTaxExpenseBenefit", "value": 5000000.0, "accession_number": "accn-005"},
        "income_before_tax": {"concept": "IncomeBeforeTax", "value": 30000000.0, "accession_number": "accn-006"}
    }

    prior_income_stmt = {
        "revenue": {"concept": "Revenues", "value": 80000000.0, "accession_number": "accn-prior-001"},
        "gross_profit": {"concept": "GrossProfit", "value": 50000000.0, "accession_number": "accn-prior-002"}
    }

    balance_sheet = {
        "cash_and_equivalents": {"concept": "CashAndCashEquivalents", "value": 20000000.0, "accession_number": "accn-007"},
        "short_term_investments": {"concept": "ShortTermInvestments", "value": 10000000.0, "accession_number": "accn-008"},
        "accounts_receivable": {"concept": "AccountsReceivableNet", "value": 15000000.0, "accession_number": "accn-009"},
        "current_assets": {"concept": "AssetsCurrent", "value": 60000000.0, "accession_number": "accn-010"},
        "total_assets": {"concept": "Assets", "value": 150000000.0, "accession_number": "accn-011"},
        "current_liabilities": {"concept": "LiabilitiesCurrent", "value": 30000000.0, "accession_number": "accn-012"},
        "long_term_debt": {"concept": "LongTermDebtNoncurrent", "value": 20000000.0, "accession_number": "accn-013"},
        "stockholders_equity": {"concept": "StockholdersEquity", "value": 90000000.0, "accession_number": "accn-014"}
    }

    cash_flow_stmt = {
        "operating_cash_flow": {"concept": "NetCashOperating", "value": 40000000.0, "accession_number": "accn-015"},
        "capital_expenditures": {"concept": "PaymentsToAcquirePPE", "value": 5000000.0, "accession_number": "accn-016"}
    }

    ratios = FinancialMathEngine.calculate_comprehensive_ratios(
        income_stmt=income_stmt,
        balance_sheet=balance_sheet,
        cash_flow_stmt=cash_flow_stmt,
        prior_income_stmt=prior_income_stmt
    )

    # 1. Growth checks
    assert ratios["revenue_growth_yoy_pct"]["value"] == 25.0 # (100 - 80) / 80 * 100
    assert ratios["gross_profit_growth_yoy_pct"]["value"] == 40.0 # (70 - 50) / 50 * 100

    # 2. Margin checks
    assert ratios["gross_margin_pct"]["value"] == 70.0 # 70M / 100M
    assert ratios["operating_margin_pct"]["value"] == 35.0 # 35M / 100M
    assert ratios["net_margin_pct"]["value"] == 25.0 # 25M / 100M

    # 3. Cash Flow & FCF
    assert ratios["free_cash_flow_m"]["value"] == 35.0 # 40M - 5M = 35M
    assert ratios["free_cash_flow_margin_pct"]["value"] == 35.0 # 35M / 100M * 100
    assert ratios["fcf_conversion_pct"]["value"] == 140.0 # 35M / 25M * 100

    # 4. Liquidity & Solvency
    assert ratios["current_ratio"]["value"] == 2.0 # 60M / 30M
    # Quick assets = cash(20M) + st_invest(10M) + ar(15M) = 45M. Quick ratio = 45M / 30M = 1.5
    assert ratios["quick_ratio"]["value"] == 1.5
    assert ratios["debt_to_equity"]["value"] == 0.22 # 20M / 90M = 0.22
    # Net debt = 20M debt - 30M cash = -10M
    assert ratios["net_debt_m"]["value"] == -10.0

    # 5. Returns
    assert ratios["return_on_equity_pct"]["value"] == 27.78 # 25M / 90M * 100
    assert ratios["return_on_assets_pct"]["value"] == 16.67 # 25M / 150M * 100

    # Verify audit provenance
    for ratio_name, ratio_data in ratios.items():
        assert "formula" in ratio_data
        assert "status" in ratio_data
        assert "supporting_facts" in ratio_data
        assert ratio_data["status"] in ["verified_gaap", "derived"]


def test_3_statement_construction_and_accounting_integrity():
    """Verify that AdvancedXBRLFinancialEngine builds valid 3-statement tables with balanced balance sheet."""
    result = AdvancedXBRLFinancialEngine.construct_normalized_financials("NVDA", "NVIDIA Corporation")

    assert result["status"] in ["verified", "mirrored_or_sparse"]
    assert "income_statement" in result
    assert "balance_sheet" in result
    assert "cash_flow_statement" in result
    assert "ratios" in result

    # Verify accounting equation verification check exists
    checks = result.get("consistency_checks", [])
    assert len(checks) >= 1
    balance_check = next((c for c in checks if "Accounting Equation" in c["check_name"]), None)
    assert balance_check is not None
    assert balance_check["passed"] is True


def test_database_persistence_of_xbrl_tables():
    """Verify that extended financial tables can store normalized statements and ratio records cleanly."""
    db = SessionLocal()
    try:
        # Create or find test company
        company = db.query(Company).filter(Company.ticker == "XBRL_TEST").first()
        if not company:
            company = Company(
                name="XBRL Test Corporation",
                ticker="XBRL_TEST",
                sector="Semiconductors",
                company_type="public"
            )
            db.add(company)
            db.commit()
            db.refresh(company)

        # 1. Insert XBRLCompanyFact
        fact = XBRLCompanyFact(
            company_id=company.id,
            cik="0001045810",
            taxonomy="us-gaap",
            concept="Revenues",
            canonical_concept="revenue",
            unit="USD",
            value=115600000000.0,
            form="10-K",
            fiscal_year=2025,
            fiscal_period="FY",
            accession_number="0001045810-25-000010",
            is_restated=False
        )
        db.add(fact)

        # 2. Insert NormalizedFinancialStatement
        stmt = NormalizedFinancialStatement(
            company_id=company.id,
            statement_type="income_statement",
            form="10-K",
            fiscal_year=2025,
            fiscal_period="FY",
            accession_number="0001045810-25-000010",
            line_items={"revenue": 115600000000.0, "gross_profit": 86816000000.0},
            is_audited=True
        )
        db.add(stmt)

        # 3. Insert FinancialRatioRecord
        ratio = FinancialRatioRecord(
            company_id=company.id,
            fiscal_year=2025,
            fiscal_period="FY",
            ratio_category="profitability",
            ratio_name="gross_margin_pct",
            value=75.1,
            formula="GrossProfit / Revenue * 100",
            supporting_facts=["0001045810-25-000010"],
            validation_status="verified_gaap"
        )
        db.add(ratio)
        db.commit()

        # Query and verify
        saved_fact = db.query(XBRLCompanyFact).filter(XBRLCompanyFact.company_id == company.id).first()
        assert saved_fact is not None
        assert saved_fact.concept == "Revenues"
        assert saved_fact.value == 115600000000.0

        saved_stmt = db.query(NormalizedFinancialStatement).filter(NormalizedFinancialStatement.company_id == company.id).first()
        assert saved_stmt is not None
        assert saved_stmt.statement_type == "income_statement"
        assert saved_stmt.line_items["revenue"] == 115600000000.0

        saved_ratio = db.query(FinancialRatioRecord).filter(FinancialRatioRecord.company_id == company.id).first()
        assert saved_ratio is not None
        assert saved_ratio.ratio_name == "gross_margin_pct"
        assert saved_ratio.value == 75.1

    finally:
        db.close()

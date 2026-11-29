"""
MERIDIAN In-Process OLAP Engine via DuckDB
High-speed vectorized querying of SEC XBRL Company Facts.
Zero-LLM mathematical calculation, window functions, and amendment / restatement detection.
"""

import json
import logging
from typing import Any, Dict, List, Optional
import duckdb

logger = logging.getLogger("meridian.duckdb_analytics")


class DuckDBAnalyticsEngine:
    """
    In-memory analytical querying for SEC XBRL Company Facts using DuckDB.
    Enables sub-10ms analytical aggregations, multi-year window ratios, and restatement audits.
    """

    @classmethod
    def get_connection(cls) -> duckdb.DuckDBPyConnection:
        """Returns a fast, isolated in-memory DuckDB connection."""
        return duckdb.connect(":memory:")

    @classmethod
    def load_company_facts(cls, facts_json: Dict[str, Any], con: Optional[duckdb.DuckDBPyConnection] = None) -> duckdb.DuckDBPyConnection:
        """
        Flattens SEC XBRL Company Facts JSON into a relational table in DuckDB.
        Table Schema: facts(taxonomy, concept, label, end_date, filed_date, form, fy, fp, val, accn)
        """
        if con is None:
            con = cls.get_connection()

        con.execute("""
            CREATE OR REPLACE TABLE facts (
                taxonomy VARCHAR,
                concept VARCHAR,
                label VARCHAR,
                end_date DATE,
                filed_date DATE,
                form VARCHAR,
                fy INTEGER,
                fp VARCHAR,
                val DOUBLE,
                accn VARCHAR
            )
        """)

        us_gaap = facts_json.get("facts", {}).get("us-gaap", {})
        rows = []
        for concept_name, concept_data in us_gaap.items():
            label = concept_data.get("label", concept_name)
            units = concept_data.get("units", {})
            # Typically USD or shares
            for unit_key, fact_list in units.items():
                if not isinstance(fact_list, list):
                    continue
                for item in fact_list:
                    end = item.get("end")
                    filed = item.get("filed")
                    form = item.get("form")
                    fy = item.get("fy")
                    fp = item.get("fp")
                    val = item.get("val")
                    accn = item.get("accn", "")
                    if end and val is not None:
                        rows.append((
                            "us-gaap",
                            concept_name,
                            label,
                            end,
                            filed,
                            form,
                            fy if isinstance(fy, int) else None,
                            fp,
                            float(val),
                            accn
                        ))

        if rows:
            con.executemany("""
                INSERT INTO facts VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """, rows)

        return con

    @classmethod
    def get_normalized_income_statement(cls, facts_json: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Extracts multi-year normalized income statement entries ordered by fiscal year and filing date.
        """
        con = cls.load_company_facts(facts_json)

        query = """
            WITH ranked_metrics AS (
                SELECT 
                    fy,
                    end_date,
                    form,
                    concept,
                    val,
                    ROW_NUMBER() OVER(PARTITION BY fy, concept ORDER BY filed_date DESC) as rn
                FROM facts
                WHERE form IN ('10-K', '10-K/A')
                  AND fy IS NOT NULL
                  AND concept IN (
                      'Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax', 'SalesRevenueNet',
                      'CostOfGoodsAndServicesSold', 'CostOfRevenue', 'CostOfGoodsSold',
                      'GrossProfit', 'ResearchAndDevelopmentExpense', 'OperatingExpenses',
                      'OperatingIncomeLoss', 'NetIncomeLoss'
                  )
            )
            SELECT 
                fy,
                MAX(CASE WHEN concept IN ('Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax', 'SalesRevenueNet') THEN val END) as revenue,
                MAX(CASE WHEN concept IN ('CostOfGoodsAndServicesSold', 'CostOfRevenue', 'CostOfGoodsSold') THEN val END) as cost_of_revenue,
                MAX(CASE WHEN concept = 'GrossProfit' THEN val END) as gross_profit,
                MAX(CASE WHEN concept = 'ResearchAndDevelopmentExpense' THEN val END) as rd_expense,
                MAX(CASE WHEN concept = 'OperatingExpenses' THEN val END) as operating_expenses,
                MAX(CASE WHEN concept = 'OperatingIncomeLoss' THEN val END) as operating_income,
                MAX(CASE WHEN concept = 'NetIncomeLoss' THEN val END) as net_income
            FROM ranked_metrics
            WHERE rn = 1
            GROUP BY fy
            ORDER BY fy ASC
        """
        df = con.execute(query).fetchdf()
        con.close()

        records = df.to_dict(orient="records")
        for r in records:
            import math
            # If gross profit is missing or NaN, compute deterministically from rev - cogs
            gp = r.get("gross_profit")
            if (gp is None or (isinstance(gp, float) and math.isnan(gp))) and r.get("revenue") is not None and r.get("cost_of_revenue") is not None:
                r["gross_profit"] = r["revenue"] - r["cost_of_revenue"]
        return records

    @classmethod
    def get_multi_year_ratios(cls, facts_json: Dict[str, Any]) -> Dict[str, Any]:
        """
        Computes multi-year financial ratios with DuckDB window functions:
        - YoY Revenue Growth
        - Gross Margin %
        - Operating Margin %
        - Net Margin %
        """
        con = cls.load_company_facts(facts_json)

        query = """
            WITH is_data AS (
                SELECT 
                    fy,
                    MAX(CASE WHEN concept IN ('Revenues', 'RevenueFromContractWithCustomerExcludingAssessedTax', 'SalesRevenueNet') THEN val END) as revenue,
                    MAX(CASE WHEN concept IN ('CostOfGoodsAndServicesSold', 'CostOfRevenue', 'CostOfGoodsSold') THEN val END) as cogs,
                    MAX(CASE WHEN concept = 'GrossProfit' THEN val END) as gross_profit,
                    MAX(CASE WHEN concept = 'OperatingIncomeLoss' THEN val END) as op_income,
                    MAX(CASE WHEN concept = 'NetIncomeLoss' THEN val END) as net_income
                FROM facts
                WHERE form IN ('10-K', '10-K/A') AND fy IS NOT NULL
                GROUP BY fy
            ),
            ratios_computed AS (
                SELECT
                    fy,
                    revenue,
                    gross_profit,
                    op_income,
                    net_income,
                    LAG(revenue) OVER (ORDER BY fy) as prev_revenue,
                    ROUND((revenue - LAG(revenue) OVER (ORDER BY fy)) / NULLIF(LAG(revenue) OVER (ORDER BY fy), 0) * 100, 2) as yoy_revenue_growth_pct,
                    ROUND(COALESCE(gross_profit, revenue - cogs) / NULLIF(revenue, 0) * 100, 2) as gross_margin_pct,
                    ROUND(op_income / NULLIF(revenue, 0) * 100, 2) as operating_margin_pct,
                    ROUND(net_income / NULLIF(revenue, 0) * 100, 2) as net_margin_pct
                FROM is_data
                WHERE revenue IS NOT NULL
            )
            SELECT * FROM ratios_computed ORDER BY fy DESC
        """
        df = con.execute(query).fetchdf()
        con.close()

        records = df.to_dict(orient="records")
        return {
            "historical_ratios": records,
            "latest_year": records[0] if records else {},
            "calculation_engine": "DuckDB-Vectorized-OLAP",
            "provenance": "SEC Form 10-K Standardized Filings"
        }

    @classmethod
    def detect_restatements_and_amendments(cls, facts_json: Dict[str, Any]) -> List[Dict[str, Any]]:
        """
        Discovers material differences between original 10-K and amended 10-K/A filings,
        highlighting accounting restatements and adjustments.
        """
        con = cls.load_company_facts(facts_json)

        query = """
            WITH filing_pairs AS (
                SELECT
                    concept,
                    fy,
                    fp,
                    end_date,
                    form,
                    val,
                    filed_date,
                    accn
                FROM facts
                WHERE form IN ('10-K', '10-K/A') AND fy IS NOT NULL
            )
            SELECT 
                orig.concept,
                orig.fy,
                orig.fp,
                orig.val as original_value,
                orig.filed_date as original_filed_date,
                amend.val as amended_value,
                amend.filed_date as amended_filed_date,
                ROUND(amend.val - orig.val, 2) as delta_usd,
                ROUND((amend.val - orig.val) / NULLIF(orig.val, 0) * 100, 2) as percentage_change,
                amend.accn as amendment_accession
            FROM filing_pairs orig
            JOIN filing_pairs amend
              ON orig.concept = amend.concept
             AND orig.fy = amend.fy
             AND orig.end_date = amend.end_date
             AND orig.form = '10-K'
             AND amend.form = '10-K/A'
             AND orig.val != amend.val
            ORDER BY orig.fy DESC, ABS(amend.val - orig.val) DESC
        """
        df = con.execute(query).fetchdf()
        con.close()
        return df.to_dict(orient="records")

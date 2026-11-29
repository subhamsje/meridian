"""
Unit Tests for MERIDIAN Deep Backend Enhancement & Open-Source Integration
Verifies:
1. DuckDB Vectorized Financial Analytics (Multi-Year statements, window ratios, restatement auditing).
2. Hybrid BM25 + Dense RAG Search (Exact CIK and clause ranking via RRF).
3. NetworkX Graph Centrality & Chokepoint Bottleneck Detection.
4. OpenPyXL 6-tab Institutional Financial Model Export.
"""

import io
import pytest
from duckdb_analytics_engine import DuckDBAnalyticsEngine
from hybrid_search_engine import HybridSearchEngine
from networkx_graph_analyzer import NetworkXGraphAnalyzer
from excel_financial_exporter import ExcelFinancialExporter


def test_duckdb_analytics_engine():
    # Sample SEC XBRL Company Facts JSON
    mock_facts = {
        "facts": {
            "us-gaap": {
                "Revenues": {
                    "label": "Total Revenues",
                    "units": {
                        "USD": [
                            {"end": "2022-12-31", "filed": "2023-02-15", "form": "10-K", "fy": 2022, "fp": "FY", "val": 26974000000},
                            {"end": "2023-12-31", "filed": "2024-02-20", "form": "10-K", "fy": 2023, "fp": "FY", "val": 60922000000},
                            {"end": "2024-12-31", "filed": "2025-02-18", "form": "10-K", "fy": 2024, "fp": "FY", "val": 120500000000}
                        ]
                    }
                },
                "CostOfGoodsAndServicesSold": {
                    "label": "Cost of Revenue",
                    "units": {
                        "USD": [
                            {"end": "2022-12-31", "filed": "2023-02-15", "form": "10-K", "fy": 2022, "fp": "FY", "val": 11618000000},
                            {"end": "2023-12-31", "filed": "2024-02-20", "form": "10-K", "fy": 2023, "fp": "FY", "val": 16621000000},
                            {"end": "2024-12-31", "filed": "2025-02-18", "form": "10-K", "fy": 2024, "fp": "FY", "val": 30125000000}
                        ]
                    }
                },
                "OperatingIncomeLoss": {
                    "label": "Operating Income",
                    "units": {
                        "USD": [
                            {"end": "2022-12-31", "filed": "2023-02-15", "form": "10-K", "fy": 2022, "fp": "FY", "val": 4224000000},
                            {"end": "2023-12-31", "filed": "2024-02-20", "form": "10-K", "fy": 2023, "fp": "FY", "val": 32972000000},
                            {"end": "2024-12-31", "filed": "2025-02-18", "form": "10-K", "fy": 2024, "fp": "FY", "val": 71200000000}
                        ]
                    }
                }
            }
        }
    }

    # 1. Test normalized income statement extraction
    is_rows = DuckDBAnalyticsEngine.get_normalized_income_statement(mock_facts)
    assert len(is_rows) == 3
    assert is_rows[0]["fy"] == 2022
    assert is_rows[2]["fy"] == 2024
    assert is_rows[2]["revenue"] == 120500000000
    assert is_rows[2]["cost_of_revenue"] == 30125000000
    assert is_rows[2]["gross_profit"] == 90375000000

    # 2. Test multi-year window ratios computation
    ratios = DuckDBAnalyticsEngine.get_multi_year_ratios(mock_facts)
    assert "historical_ratios" in ratios
    hist = ratios["historical_ratios"]
    assert len(hist) == 3
    # 2024 revenue growth over 2023: (120500 - 60922)/60922 * 100 = ~97.79%
    assert hist[0]["fy"] == 2024
    assert hist[0]["yoy_revenue_growth_pct"] > 90.0
    assert hist[0]["gross_margin_pct"] == 75.0  # 90375 / 120500 * 100 = 75.0%

    # 3. Test restatement detection
    mock_amended_facts = {
        "facts": {
            "us-gaap": {
                "Revenues": {
                    "label": "Total Revenues",
                    "units": {
                        "USD": [
                            {"end": "2023-12-31", "filed": "2024-02-20", "form": "10-K", "fy": 2023, "fp": "FY", "val": 60922000000, "accn": "0001-orig"},
                            {"end": "2023-12-31", "filed": "2024-08-15", "form": "10-K/A", "fy": 2023, "fp": "FY", "val": 59500000000, "accn": "0001-amend"}
                        ]
                    }
                }
            }
        }
    }
    restatements = DuckDBAnalyticsEngine.detect_restatements_and_amendments(mock_amended_facts)
    assert len(restatements) == 1
    assert restatements[0]["concept"] == "Revenues"
    assert restatements[0]["original_value"] == 60922000000
    assert restatements[0]["amended_value"] == 59500000000
    assert restatements[0]["delta_usd"] == -1422000000


def test_hybrid_search_bm25_rrf():
    corpus = [
        {
            "id": "chunk_01",
            "title": "SEC 10-K Item 1A",
            "text": "Risk Factors: CIK0001045810 relies heavily on single-source supplier TSMC for CoWoS packaging.",
            "category": "sec_filing"
        },
        {
            "id": "chunk_02",
            "title": "Q3 Earnings Call",
            "text": "Management notes strong commercial adoption across enterprise AI customers.",
            "category": "transcript"
        },
        {
            "id": "chunk_03",
            "title": "SEC 10-Q Item 1A",
            "text": "BIS export control thresholds may limit GPU interconnect bandwidth below 2400 MT/s.",
            "category": "sec_filing"
        }
    ]

    # Query matching exact CIK and packaging keyword
    query = "CIK0001045810 CoWoS packaging"
    results = HybridSearchEngine.hybrid_search(query, corpus, top_k=2)

    assert len(results) > 0
    top_result = results[0]
    assert top_result.chunk_id == "chunk_01"
    assert top_result.bm25_score > 0
    assert top_result.rrf_score > 0
    assert "TSMC" in top_result.text


def test_networkx_graph_analyzer():
    nodes = [
        {"id": "comp_nvda", "label": "NVIDIA", "sector": "Semiconductors", "type": "target_entity"},
        {"id": "comp_tsmc", "label": "TSMC", "sector": "Foundry", "type": "supplier"},
        {"id": "comp_asml", "label": "ASML", "sector": "Lithography", "type": "supplier"},
        {"id": "comp_msft", "label": "Microsoft Azure", "sector": "Cloud", "type": "customer"},
        {"id": "comp_aws", "label": "AWS", "sector": "Cloud", "type": "customer"}
    ]

    edges = [
        {"id": "e1", "source": "comp_asml", "target": "comp_tsmc", "relationship": "lithography_supplier", "confidence": 0.99},
        {"id": "e2", "source": "comp_tsmc", "target": "comp_nvda", "relationship": "exclusive_foundry", "confidence": 0.99},
        {"id": "e3", "source": "comp_nvda", "target": "comp_msft", "relationship": "primary_compute_provider", "confidence": 0.98},
        {"id": "e4", "source": "comp_nvda", "target": "comp_aws", "relationship": "primary_compute_provider", "confidence": 0.97}
    ]

    analysis = NetworkXGraphAnalyzer.analyze_centrality_and_bottlenecks(
        nodes=nodes,
        edges=edges,
        target_company_id="comp_nvda"
    )

    assert analysis["node_count"] == 5
    assert analysis["edge_count"] == 4
    assert "nodes_analysis" in analysis
    
    # TSMC betweenness centrality should be positive as a bridge
    tsmc_metrics = analysis["nodes_analysis"]["comp_tsmc"]
    assert tsmc_metrics["betweenness_centrality"] > 0

    # Bottleneck detection should flag TSMC as single-source supplier to NVIDIA
    bottlenecks = analysis["bottlenecks"]
    assert any(b["node_id"] == "comp_tsmc" for b in bottlenecks)


def test_openpyxl_excel_exporter():
    mock_inv_data = {
        "company_name": "NVIDIA Corporation",
        "ticker": "NVDA",
        "core_thesis": "Leader in Accelerated Computing and AI Infrastructure",
        "claims": [
            {
                "id": "claim_01",
                "role": "Forensic Accountant",
                "statement": "TSMC CoWoS packaging allocation accounts for 100% of advanced AI accelerator production.",
                "src": "SEC 10-K Item 1",
                "sha": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
            }
        ]
    }

    # Generate workbook stream
    stream = ExcelFinancialExporter.generate_investigation_model(mock_inv_data)
    assert isinstance(stream, io.BytesIO)
    workbook_bytes = stream.getvalue()
    assert len(workbook_bytes) > 2000
    assert workbook_bytes.startswith(b"PK")  # ZIP container header for .xlsx

    # Test generate_workbook alias
    wb_bytes2 = ExcelFinancialExporter.generate_workbook(mock_inv_data)
    assert len(wb_bytes2) > 2000
    assert wb_bytes2.startswith(b"PK")

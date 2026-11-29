"""
MERIDIAN Corporate Ecosystem Graph Analyzer via NetworkX
Calculates graph centrality metrics, betweenness centrality, PageRank,
and flags single-point-of-failure bottlenecks (e.g. sole-source foundry or customer chokepoints).
"""

import logging
from typing import Dict, Any, List, Optional
import networkx as nx

logger = logging.getLogger("meridian.networkx_analyzer")


class NetworkXGraphAnalyzer:
    """
    Analyzes corporate knowledge and supply-chain dependency graphs.
    Identifies high-centrality chokepoints, sole-source dependencies, and contagion risks.
    """

    @classmethod
    def build_digraph(
        cls,
        nodes: List[Dict[str, Any]],
        edges: List[Dict[str, Any]]
    ) -> nx.DiGraph:
        """
        Builds a directed NetworkX DiGraph from node and edge definitions.
        """
        G = nx.DiGraph()

        for node in nodes:
            node_id = node.get("id")
            if node_id:
                G.add_node(
                    node_id,
                    label=node.get("label", node_id),
                    sector=node.get("sector", "unknown"),
                    node_type=node.get("type", "entity")
                )

        for edge in edges:
            src = edge.get("source")
            tgt = edge.get("target")
            if src and tgt:
                rel = edge.get("relationship", "associated_with")
                conf = float(edge.get("confidence", 1.0))
                # Weight: higher confidence implies stronger dependency
                G.add_edge(src, tgt, relationship=rel, weight=conf, id=edge.get("id"))

        return G

    @classmethod
    def analyze_centrality_and_bottlenecks(
        cls,
        nodes: List[Dict[str, Any]],
        edges: List[Dict[str, Any]],
        target_company_id: Optional[str] = None
    ) -> Dict[str, Any]:
        """
        Calculates:
        1. Betweenness Centrality: Identifies chokepoint brokers between clusters.
        2. In-Degree & Out-Degree Centrality: Distinguishes key suppliers from core customers.
        3. PageRank: Measures structural prestige and systematic importance.
        4. Chokepoint & Bottleneck Detection: Flags sole-source suppliers and concentration risks.
        """
        if not nodes or not edges:
            return {
                "nodes_analysis": {},
                "bottlenecks": [],
                "chokepoints": [],
                "density": 0.0,
                "is_dag": True
            }

        G = cls.build_digraph(nodes, edges)

        # 1. Centrality Metrics
        try:
            betweenness = nx.betweenness_centrality(G, weight="weight")
        except Exception:
            betweenness = {n: 0.0 for n in G.nodes()}

        try:
            in_degree = nx.in_degree_centrality(G)
            out_degree = nx.out_degree_centrality(G)
        except Exception:
            in_degree = {n: 0.0 for n in G.nodes()}
            out_degree = {n: 0.0 for n in G.nodes()}

        try:
            pagerank = nx.pagerank(G, weight="weight")
        except Exception:
            pagerank = {n: 1.0 / len(G) for n in G.nodes()} if len(G) > 0 else {}

        # 2. Bottlenecks & Chokepoint Identification
        bottlenecks = []
        chokepoints = []

        node_lookup = {n.get("id"): n for n in nodes}

        # Check for suppliers with high betweenness or sole connections to the target
        for node_id in G.nodes():
            n_data = node_lookup.get(node_id, {})
            label = n_data.get("label", node_id)
            bw_score = betweenness.get(node_id, 0.0)
            in_deg = in_degree.get(node_id, 0.0)
            out_deg = out_degree.get(node_id, 0.0)
            pr_score = pagerank.get(node_id, 0.0)

            # High betweenness signifies a structural chokepoint
            if bw_score >= 0.15:
                chokepoints.append({
                    "node_id": node_id,
                    "label": label,
                    "betweenness_centrality": round(bw_score, 4),
                    "risk_type": "high_betweenness_chokepoint",
                    "description": f"{label} acts as a key structural bridge with betweenness score {round(bw_score, 3)}"
                })

            # High in-degree and low alternative edges can indicate sole supplier
            predecessors = list(G.predecessors(node_id))
            successors = list(G.successors(node_id))
            
            # If target company has only 1 incoming supplier of a specific category
            if target_company_id and node_id != target_company_id:
                if target_company_id in successors and len(predecessors) <= 1:
                    bottlenecks.append({
                        "node_id": node_id,
                        "label": label,
                        "pagerank": round(pr_score, 4),
                        "dependency_type": "sole_source_upstream_supplier",
                        "risk_level": "CRITICAL",
                        "description": f"Target firm directly depends on {label} with minimal alternative supplier redundancies."
                    })

        # Summary statistics
        density = nx.density(G)
        is_dag = nx.is_directed_acyclic_graph(G)

        # Map back to node data
        nodes_analysis = {}
        for node_id in G.nodes():
            nodes_analysis[node_id] = {
                "betweenness_centrality": round(betweenness.get(node_id, 0.0), 4),
                "in_degree_centrality": round(in_degree.get(node_id, 0.0), 4),
                "out_degree_centrality": round(out_degree.get(node_id, 0.0), 4),
                "pagerank": round(pagerank.get(node_id, 0.0), 4)
            }

        return {
            "nodes_analysis": nodes_analysis,
            "bottlenecks": bottlenecks,
            "chokepoints": chokepoints,
            "density": round(density, 4),
            "is_dag": is_dag,
            "node_count": len(G.nodes()),
            "edge_count": len(G.edges())
        }

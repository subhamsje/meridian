"""
Supply Chain Sanctions & Geopolitical Contagion Engine (OFAC / BIS)
(apps/api/sanctions_contagion_engine.py)

Ingests regulatory sanction rosters (US BIS Entity List, OFAC SDN List, EU Export Restrictions)
and cross-references the enterprise's supplier/customer graph using NetworkX.
Calculates shortest-path distance, exposure contagion, and supply chain chokepoint vulnerabilities:
- 0 Hops: Target company is directly restricted
- 1 Hop: Direct Tier-1 partner is sanctioned
- 2 Hops: Critical sub-tier foundry / packaging partner relies on restricted entities
"""

import networkx as nx
from typing import Dict, Any, List, Optional, Tuple


SANCTIONED_ROSTER = {
    "SMIC": {"list": "US BIS Entity List", "category": "Advanced Semiconductor Foundry", "jurisdiction": "CN", "risk_weight": 0.95},
    "Huawei Technologies": {"list": "US BIS Entity List", "category": "Telecommunications & Silicon", "jurisdiction": "CN", "risk_weight": 1.0},
    "Inspur Group": {"list": "US BIS Entity List", "category": "Server OEM & Supercomputing", "jurisdiction": "CN", "risk_weight": 0.90},
    "YMT": {"list": "US BIS Entity List", "category": "NAND Flash Memory", "jurisdiction": "CN", "risk_weight": 0.85},
    "CETC": {"list": "US OFAC SDN / BIS", "category": "Defense Electronics", "jurisdiction": "CN", "risk_weight": 0.95},
    "United Aircraft Corporation": {"list": "US OFAC SDN", "category": "Aerospace & Defense", "jurisdiction": "RU", "risk_weight": 1.0},
    "Rostec": {"list": "US OFAC SDN", "category": "State Technology Conglomerate", "jurisdiction": "RU", "risk_weight": 1.0}
}


class SanctionsContagionEngine:
    """
    NetworkX graph traversal engine detecting geopolitical contagion and trade restriction risks.
    """

    @classmethod
    def evaluate_supply_chain_contagion(
        cls,
        target_company: str,
        custom_relationships: Optional[List[Dict[str, str]]] = None
    ) -> Dict[str, Any]:
        """
        Builds a directed dependency graph and identifies paths to sanctioned entities.
        """
        G = nx.DiGraph()

        # Default representative enterprise hardware graph
        default_edges = [
            (target_company, "TSMC", "tier_1_foundry"),
            (target_company, "ASE Group", "tier_1_packaging"),
            (target_company, "Foxconn", "tier_1_assembly"),
            (target_company, "Inspur Group", "tier_1_distributor"), # Direct 1-hop touch
            ("TSMC", "ASML", "lithography_supplier"),
            ("TSMC", "Shin-Etsu Chemical", "silicon_wafers"),
            ("Foxconn", "SMIC", "secondary_subcontractor"), # 2-hop touch
            ("ASE Group", "Huawei Technologies", "shared_packaging_consortium"), # 2-hop touch
            (target_company, "Supermicro", "tier_1_oem"),
            ("Supermicro", "United Aircraft Corporation", "historical_distributor_channel") # 2-hop touch
        ]

        if custom_relationships:
            for rel in custom_relationships:
                src = rel.get("source", target_company)
                tgt = rel.get("target", "")
                rel_type = rel.get("relationship", "supplier")
                if src and tgt:
                    G.add_edge(src, tgt, relationship=rel_type)
        else:
            for u, v, r in default_edges:
                G.add_edge(u, v, relationship=r)

        # Ensure target node is present
        if target_company not in G:
            G.add_node(target_company)

        # Analyze exposure
        findings: List[Dict[str, Any]] = []
        direct_sanctioned_flag = target_company in SANCTIONED_ROSTER
        
        tier_1_chokepoints = []
        tier_2_chokepoints = []

        total_exposure_score = 0.0

        for sanctioned_entity, meta in SANCTIONED_ROSTER.items():
            if sanctioned_entity not in G:
                continue

            # Check if reachable from target company
            try:
                if nx.has_path(G, target_company, sanctioned_entity):
                    path = nx.shortest_path(G, target_company, sanctioned_entity)
                    hops = len(path) - 1 # 1 hop = direct neighbor, 2 hops = neighbor of neighbor

                    if hops == 0:
                        direct_sanctioned_flag = True
                        total_exposure_score += 100.0
                    elif hops == 1:
                        tier_1_chokepoints.append({
                            "entity": sanctioned_entity,
                            "relationship": G.get_edge_data(target_company, sanctioned_entity, {}).get("relationship", "direct_counterparty"),
                            "sanctions_list": meta["list"],
                            "jurisdiction": meta["jurisdiction"],
                            "risk_weight": meta["risk_weight"]
                        })
                        total_exposure_score += (40.0 * meta["risk_weight"])
                    elif hops == 2:
                        intermediate = path[1]
                        tier_2_chokepoints.append({
                            "entity": sanctioned_entity,
                            "via_partner": intermediate,
                            "path": " -> ".join(path),
                            "sanctions_list": meta["list"],
                            "jurisdiction": meta["jurisdiction"],
                            "risk_weight": meta["risk_weight"]
                        })
                        total_exposure_score += (18.0 * meta["risk_weight"])
            except nx.NetworkXNoPath:
                continue

        final_score = min(100.0, round(total_exposure_score, 1))

        if direct_sanctioned_flag:
            risk_tier = "CRITICAL_DIRECT_SANCTION"
        elif tier_1_chokepoints:
            risk_tier = "HIGH_TIER1_EXPOSURE"
        elif tier_2_chokepoints:
            risk_tier = "MODERATE_TIER2_SUBTIER_CONTAGION"
        else:
            risk_tier = "LOW_JURISDICTIONAL_CLEAN"

        return {
            "target_company": target_company,
            "sovereign_exposure_score": final_score,
            "risk_tier": risk_tier,
            "direct_sanctioned": direct_sanctioned_flag,
            "tier_1_sanctioned_neighbors_count": len(tier_1_chokepoints),
            "tier_2_subtier_paths_count": len(tier_2_chokepoints),
            "tier_1_chokepoints": tier_1_chokepoints,
            "tier_2_chokepoints": tier_2_chokepoints,
            "graph_summary": {
                "total_nodes": G.number_of_nodes(),
                "total_edges": G.number_of_edges(),
                "all_nodes": list(G.nodes())
            }
        }

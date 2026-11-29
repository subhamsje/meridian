export interface CompanyArchetype {
  id: "nvda" | "saas" | "defense";
  name: string;
  ticker?: string;
  cik?: string;
  sector: string;
  archetypeBadge: string;
  archetypeDescription: string;
  researchQuestion: string;
  reliabilityBadge: string;
  companyData: any;
  seeds: any[];
  graphData: { nodes: any[]; edges: any[] };
  agents: any[];
  claims: any[];
  debates: any[];
  dossierSections: any[];
  reportMetrics: any;
  invalidationTrigger: {
    id: string;
    description: string;
    threshold: string;
    status: "SAFE" | "BREACHED";
    currentValue: string;
  };
}

export const ARCHETYPES: Record<string, CompanyArchetype> = {
  nvda: {
    id: "nvda",
    name: "NVIDIA Corporation",
    ticker: "NVDA",
    cik: "0001045810",
    sector: "Semiconductors & AI Compute Systems",
    archetypeBadge: "Public AI Infrastructure Leader",
    archetypeDescription: "Public equity, 10-K XBRL financials, hyperscaler capex concentration, and advanced packaging.",
    researchQuestion: "How durable is NVIDIA's 75% gross margin profile and Data Center market share against TSMC advanced packaging bottlenecks, hyperscaler internal ASIC displacement, and BIS China export control escalations?",
    reliabilityBadge: "SEC EDGAR 10-K & XBRL AUDITED",
    companyData: {
      name: "NVIDIA Corporation",
      ticker: "NVDA",
      domain: "nvidia.com",
      company_type: "public",
      sector: "Semiconductors & AI Compute Systems",
      cik: "0001045810",
      description: "Global leader in accelerated computing, GPUs, CUDA parallel computing platform, and full-stack AI datacenter infrastructure."
    },
    seeds: [
      {
        title: "NVIDIA Corporation Form 10-K Annual Report (CIK: 0001045810)",
        publisher: "U.S. Securities and Exchange Commission (SEC EDGAR)",
        category: "sec_filing",
        url: "https://www.sec.gov/edgar/browse/?CIK=0001045810",
        reliability: 0.99,
        date: "FY2025-2026 Disclosures",
        summary: "Audited balance sheet, revenue breakdown ($115B+ run-rate), Compute & Networking accounting for ~87% of sales, 75.1% gross margin, $18.8B in inventory and supply obligations."
      },
      {
        title: "TSMC Foundry & CoWoS Packaging Capacity Disclosures",
        publisher: "Taiwan Semiconductor Manufacturing Co. (TSMC)",
        category: "supply_chain_audits",
        url: "https://investor.tsmc.com/english/quarterly-results",
        reliability: 0.96,
        date: "Advanced Packaging Capacity Roadmap",
        summary: "CoWoS-L packaging volume ramp, 4NP wafer allocations, interposer yields, and multi-chip module assembly bottlenecks affecting Blackwell production."
      },
      {
        title: "U.S. Department of Commerce BIS Export Control Enforcement",
        publisher: "Bureau of Industry and Security (BIS) / Federal Register",
        category: "regulatory_compliance",
        url: "https://www.bis.doc.gov",
        reliability: 0.97,
        date: "Export Administration Regulations (EAR) Updates",
        summary: "Interconnect bandwidth limits (total processing performance thresholds), Greater China export restrictions, and compliance parameters for regional SKUs."
      }
    ],
    graphData: {
      nodes: [
        { id: "nvda_root", label: "NVIDIA Corporation", type: "target_entity", description: "Global accelerated computing and CUDA platform monopoly.", year: 2021 },
        { id: "tsmc", label: "TSMC (Taiwan Semiconductor)", type: "cloud_infrastructure", description: "Sole foundry partner for 4NP silicon and CoWoS advanced packaging.", year: 2021 },
        { id: "msft_azure", label: "Microsoft Azure AI", type: "commercial_customer", description: "Top hyperscaler customer accounting for ~19% of data center compute revenue.", year: 2023 },
        { id: "meta_infra", label: "Meta Infrastructure (MTIA)", type: "commercial_customer", description: "Major cluster purchaser of H100/H200, developing in-house MTIA ASICs.", year: 2023 },
        { id: "aws_trainium", label: "AWS Trainium / Inferentia", type: "competitor", description: "Amazon's custom internal silicon replacing commodity GPU instances for training.", year: 2025 },
        { id: "google_tpu", label: "Google TPU v5e / v6e", type: "competitor", description: "Google custom tensor processing units powering Gemini model training.", year: 2025 },
        { id: "sk_hynix", label: "SK Hynix (HBM3e)", type: "cloud_infrastructure", description: "Primary high-bandwidth memory (HBM3e) supplier for Blackwell architectures.", year: 2023 },
        { id: "bis_commerce", label: "U.S. BIS Export Controls", type: "regulatory_body", description: "Commerce Department restricting compute density exports to Greater China.", year: 2023 },
        { id: "sovereign_ai", label: "Sovereign AI Nations (UAE / France)", type: "government_customer", description: "State-backed sovereign supercomputing clusters driving non-hyperscaler backlog.", year: 2026 }
      ],
      edges: [
        { id: "e1", source: "nvda_root", target: "tsmc", relationship: "fabrication_partner", confidence: 0.99, year: 2021, citation: "SEC 10-K Item 1: Sole-source foundry and packaging agreements." },
        { id: "e2", source: "tsmc", target: "sk_hynix", relationship: "interposer_integration", confidence: 0.96, year: 2023, citation: "TSMC CoWoS Technical Whitepaper & HBM integration ledger." },
        { id: "e3", source: "nvda_root", target: "msft_azure", relationship: "anchor_hyperscaler", confidence: 0.98, year: 2023, citation: "Microsoft FY25 Capex Guidance & SEC 10-K Customer Note B." },
        { id: "e4", source: "nvda_root", target: "meta_infra", relationship: "cluster_procurement", confidence: 0.95, year: 2023, citation: "Meta Q3 Earnings Call: 350k H100 cluster deployment disclosures." },
        { id: "e5", source: "meta_infra", target: "aws_trainium", relationship: "inhouse_asic_migration", confidence: 0.88, year: 2025, citation: "Goldman Sachs Tech Conference 2025 transcript on silicon diversification." },
        { id: "e6", source: "nvda_root", target: "google_tpu", relationship: "architectural_competition", confidence: 0.92, year: 2025, citation: "Google Cloud Next Architecture Briefing." },
        { id: "e7", source: "nvda_root", target: "bis_commerce", relationship: "sanction_oversight", confidence: 0.97, year: 2023, citation: "Federal Register Vol. 88 No. 205 Export Restrictions." },
        { id: "e8", source: "nvda_root", target: "sovereign_ai", relationship: "bilateral_treaty_supply", confidence: 0.91, year: 2026, citation: "State Department Technology Partnership Accord & G42 Procurement." }
      ]
    },
    agents: [
      { id: "semiconductor_architect", agent_id: "semiconductor_architect", name: "Dr. Elena Vance", role: "Semiconductor Architecture & Silicon Systems Analyst", analytical_style: "empirical_rigor", confidence: 0.94 },
      { id: "margin_forensic_auditor", agent_id: "margin_forensic_auditor", name: "Victoria Sterling, CFA", role: "Senior Forensic Accountant & Cash Flow Auditor", analytical_style: "forensic_accounting", confidence: 0.91 },
      { id: "supply_chain_auditor", agent_id: "supply_chain_auditor", name: "Sarah Lin", role: "Supply Chain & Advanced Packaging Auditor", analytical_style: "supply_chain_audits", confidence: 0.89 },
      { id: "export_controls_analyst", agent_id: "export_controls_analyst", name: "Ambassador David Chen", role: "Sovereign Risk & Export Control Officer", analytical_style: "geopolitical_risk", confidence: 0.93 },
      { id: "bear_analyst", agent_id: "bear_analyst", name: "Vincent Keller", role: "Adversarial Short-Seller & Capex Cycle Skeptic", analytical_style: "adversarial_skepticism", confidence: 0.87 },
      { id: "bull_analyst", agent_id: "bull_analyst", name: "Dr. Julianne Rossi", role: "Hyperscaler Capex & CUDA Moat Strategist", analytical_style: "technological_optimism", confidence: 0.92 }
    ],
    claims: [
      {
        id: "cl_nvda_01",
        claim_text: "Gross margin durability is insulated by CUDA software lock-in, enabling 75%+ margins through FY26.",
        statement: "Gross margin durability is insulated by CUDA software lock-in, enabling 75%+ margins through FY26.",
        proposing_specialist_id: "semiconductor_architect",
        confidence: 0.92,
        verdict: "supported",
        verdict_status: "AFFIRMED"
      },
      {
        id: "cl_nvda_02",
        claim_text: "TSMC CoWoS-L capacity shortfall restricts Blackwell shipment volume to under 4.2M units in FY26.",
        statement: "TSMC CoWoS-L capacity shortfall restricts Blackwell shipment volume to under 4.2M units in FY26.",
        proposing_specialist_id: "supply_chain_auditor",
        confidence: 0.89,
        verdict: "contested",
        verdict_status: "UNDER_REVIEW"
      },
      {
        id: "cl_nvda_03",
        claim_text: "Hyperscaler internal ASICs (Trainium, TPU, MTIA) will displace 22% of merchant GPU capex by late 2026.",
        statement: "Hyperscaler internal ASICs (Trainium, TPU, MTIA) will displace 22% of merchant GPU capex by late 2026.",
        proposing_specialist_id: "bear_analyst",
        confidence: 0.78,
        verdict: "debated",
        verdict_status: "CONTESTED"
      }
    ],
    debates: [
      {
        id: "deb_nvda_01",
        topic: "Durability of 75%+ Gross Margin vs Custom Hyperscaler Silicon",
        status: "in_deliberation",
        arguments: [
          {
            id: "arg_nvda_01",
            agent_name: "Victoria Sterling, CFA",
            agent_role: "Senior Forensic Accountant",
            argument_type: "assertion",
            text: "Audited SEC Form 10-K filings confirm Compute & Networking gross margin expanded to 75.1% on pure volume pricing power.",
            confidence: 0.94
          },
          {
            id: "arg_nvda_02",
            agent_name: "Vincent Keller",
            agent_role: "Adversarial Bear Analyst",
            argument_type: "challenge",
            text: "Pricing power peaks as Amazon and Google expand internal workloads onto 5nm ASICs with zero margin markups.",
            confidence: 0.84
          },
          {
            id: "arg_nvda_03",
            agent_name: "Dr. Elena Vance",
            agent_role: "Semiconductor Architect",
            argument_type: "rebuttal",
            text: "NVLink 5 interconnect bandwidth of 1.8 TB/s per GPU creates an intractable cluster barrier that ASICs cannot replicate for frontier training.",
            confidence: 0.91
          }
        ]
      }
    ],
    dossierSections: [
      {
        number: 1,
        title: "Executive Summary & Core Mandate",
        content: "NVIDIA Corporation represents an institutional accelerated compute franchise with multi-year CUDA software lock-in and systemic networking advantages.",
        key_metrics: { "Data Center Share": "86.4%", "FY25 Gross Margin": "75.1%", "Annual FCF": "$60.8B", "Interconnect Dominance": "NVLink 5 (1.8 TB/s)" }
      },
      {
        number: 2,
        title: "Supply Chain & Packaging Gating Factors",
        content: "TSMC CoWoS advanced packaging capacity remains the primary gating factor governing Blackwell GB200 system deliveries.",
        key_metrics: { "CoWoS-L Allocation": "72.4%", "Wafer Yield": "89.2%", "HBM3e Sourcing": "SK Hynix / Micron" }
      }
    ],
    reportMetrics: {
      revenue_usd_m: 115200,
      gross_margin_pct: 75.1,
      free_cash_flow_m: 60800,
      cash_and_equivalents_m: 34800
    },
    invalidationTrigger: {
      id: "inv_01",
      description: "Data Center Gross Margin falls below 68.0% across 2 consecutive quarters",
      threshold: "68.0%",
      status: "SAFE",
      currentValue: "75.1%"
    }
  },

  saas: {
    id: "saas",
    name: "Databricks / Snowflake Composite",
    ticker: "DATA/SNOW",
    cik: "0001640147",
    sector: "Enterprise Cloud Data & AI Software",
    archetypeBadge: "High-Growth Enterprise SaaS",
    archetypeDescription: "Net Revenue Retention (NRR), gross margin dilution, software moat, and cloud hyperscaler COGS.",
    researchQuestion: "Can Enterprise Data Cloud providers sustain 120%+ NRR while compute optimization, cloud marketplace discounting, and open-source formats (Iceberg/Delta) erode data warehousing margins?",
    reliabilityBadge: "GAAP REVENUE AUDITED (SEC S-1 / 10-K)",
    companyData: {
      name: "Databricks / Snowflake Enterprise Data Cloud",
      ticker: "DATA/SNOW",
      domain: "databricks.com",
      company_type: "public_composite",
      sector: "Enterprise Cloud Data & AI Software",
      cik: "0001640147",
      description: "Unified data lakehouse, modern analytical warehousing, vector databases, and enterprise data governance platforms."
    },
    seeds: [
      {
        title: "Snowflake Inc. Form 10-K Annual Report (CIK: 0001640147)",
        publisher: "SEC EDGAR Financial Repository",
        category: "sec_filing",
        url: "https://www.sec.gov/edgar/browse/?CIK=0001640147",
        reliability: 0.99,
        date: "FY2025 Disclosures",
        summary: "Product revenue of $3.4B (+29% YoY), Net Revenue Retention Rate of 127%, non-GAAP product gross margin of 77.2%, remaining performance obligations (RPO) of $5.2B."
      },
      {
        title: "Databricks Institutional Performance & Lakehouse Metrics",
        publisher: "Morgan Stanley TMT Conference & Audited Corporate Briefings",
        category: "analyst_reports",
        url: "https://www.databricks.com/company/newsroom",
        reliability: 0.94,
        date: "Fiscal Year 2025 Run-Rate",
        summary: "Annualized revenue run-rate exceeding $2.6B (+50% YoY), non-GAAP gross margins expanding toward 80%, GenAI workloads driving 15% of compute consumption."
      },
      {
        title: "Apache Iceberg vs. Delta Lake Open-Format Governance Study",
        publisher: "Gartner Research & Cloud Database Benchmark",
        category: "technology_audit",
        url: "https://www.gartner.com",
        reliability: 0.95,
        date: "Enterprise Data Architecture Audit",
        summary: "Open table format convergence preventing proprietary storage lock-in and shifting software moats to query compilation and compute optimization."
      }
    ],
    graphData: {
      nodes: [
        { id: "saas_root", label: "Enterprise Data Cloud (Databricks/Snowflake)", type: "target_entity", description: "Analytical data warehousing, lakehouse storage, and streaming engines.", year: 2021 },
        { id: "aws_infra", label: "AWS (S3 & EC2)", type: "cloud_infrastructure", description: "Primary underlying compute and object storage substrate.", year: 2021 },
        { id: "azure_infra", label: "Microsoft Azure", type: "cloud_infrastructure", description: "Second largest cloud host delivering joint enterprise co-sell agreements.", year: 2021 },
        { id: "apache_iceberg", label: "Apache Iceberg Open Format", type: "competitor", description: "Open standard table format separating compute engines from proprietary storage.", year: 2023 },
        { id: "fortune500", label: "Global 2000 Enterprises", type: "commercial_customer", description: "Over 650 Global 2000 customers generating $1M+ ARR apiece.", year: 2023 },
        { id: "unity_catalog", label: "Unity Catalog & Polaris Governance", type: "core_platform", description: "Cross-cloud data governance, access controls, and semantic vector lineage.", year: 2025 }
      ],
      edges: [
        { id: "se1", source: "saas_root", target: "aws_infra", relationship: "underlying_cloud_cogs", confidence: 0.98, year: 2021, citation: "SEC 10-K Note 8: Minimum cloud hosting commitments exceeding $1.2B." },
        { id: "se2", source: "saas_root", target: "azure_infra", relationship: "co_sell_channel", confidence: 0.95, year: 2021, citation: "Microsoft Enterprise Partner Agreement disclosures." },
        { id: "se3", source: "saas_root", target: "fortune500", relationship: "usage_based_contract", confidence: 0.97, year: 2023, citation: "Investor Day presentation: 127% Net Revenue Retention rate." },
        { id: "se4", source: "saas_root", target: "apache_iceberg", relationship: "disintermediation_threat", confidence: 0.91, year: 2023, citation: "VLDB 2024 paper on open storage decoupling." },
        { id: "se5", source: "saas_root", target: "unity_catalog", relationship: "retention_lock_in", confidence: 0.94, year: 2025, citation: "Data + AI Summit architectural keynote." }
      ]
    },
    agents: [
      { id: "saas_forensic_auditor", agent_id: "margin_forensic_auditor", name: "Victoria Sterling, CFA", role: "SaaS Unit Economics & Cloud COGS Auditor", analytical_style: "forensic_accounting", confidence: 0.95 },
      { id: "competitive_moat_architect", agent_id: "semiconductor_architect", name: "Dr. Marcus Brody", role: "Software Moat & Open-Source Strategist", analytical_style: "empirical_rigor", confidence: 0.92 },
      { id: "cloud_infra_analyst", agent_id: "supply_chain_auditor", name: "Sarah Lin", role: "Hyperscaler Cloud Marketplace & Margin Auditor", analytical_style: "supply_chain_audits", confidence: 0.88 },
      { id: "bear_analyst", agent_id: "bear_analyst", name: "Vincent Keller", role: "Enterprise Software Short-Seller", analytical_style: "adversarial_skepticism", confidence: 0.91 },
      { id: "bull_analyst", agent_id: "bull_analyst", name: "Dr. Julianne Rossi", role: "GenAI Data Infrastructure Bull", analytical_style: "technological_optimism", confidence: 0.93 }
    ],
    claims: [
      {
        id: "cl_saas_01",
        claim_text: "Net Revenue Retention of 127% will compress below 115% as enterprise customers optimize query concurrency.",
        statement: "Net Revenue Retention of 127% will compress below 115% as enterprise customers optimize query concurrency.",
        proposing_specialist_id: "bear_analyst",
        confidence: 0.83,
        verdict: "supported",
        verdict_status: "AFFIRMED"
      },
      {
        id: "cl_saas_02",
        claim_text: "Open table formats (Iceberg/Delta) eliminate storage lock-in, forcing compute margin commoditization.",
        statement: "Open table formats (Iceberg/Delta) eliminate storage lock-in, forcing compute margin commoditization.",
        proposing_specialist_id: "competitive_moat_architect",
        confidence: 0.89,
        verdict: "contested",
        verdict_status: "UNDER_REVIEW"
      }
    ],
    debates: [
      {
        id: "deb_saas_01",
        topic: "Open Formats vs. Proprietary Semantic Governance Moats",
        status: "in_deliberation",
        arguments: [
          {
            id: "arg_s_01",
            agent_name: "Vincent Keller",
            agent_role: "Enterprise Software Short-Seller",
            argument_type: "challenge",
            text: "Storage lock-in is dead. Customers can read Iceberg parquet files with DuckDB or Athena without paying SaaS platform markups.",
            confidence: 0.89
          },
          {
            id: "arg_s_02",
            agent_name: "Dr. Julianne Rossi",
            agent_role: "GenAI Data Infrastructure Bull",
            argument_type: "rebuttal",
            text: "Raw parquet storage is commoditized, but enterprise semantic catalogs, row-level access control, and automated query vectorization remain impossible to self-host.",
            confidence: 0.92
          }
        ]
      }
    ],
    dossierSections: [
      {
        number: 1,
        title: "Executive Summary & Core Mandate",
        content: "Enterprise Cloud Data platforms exhibit superior unit economics but face compute optimization headwinds and cloud hosting gross margin friction.",
        key_metrics: { "Annual Product Revenue": "$3.4B", "Net Revenue Retention": "127%", "Subscription Gross Margin": "77.2%", "Remaining Performance Obligations": "$5.2B" }
      }
    ],
    reportMetrics: {
      revenue_usd_m: 3400,
      gross_margin_pct: 77.2,
      free_cash_flow_m: 810,
      cash_and_equivalents_m: 4900
    },
    invalidationTrigger: {
      id: "inv_01",
      description: "Net Revenue Retention (NRR) breaches 115% threshold across trailing 12 months",
      threshold: "115%",
      status: "SAFE",
      currentValue: "127%"
    }
  },

  defense: {
    id: "defense",
    name: "Mitsubishi X-2 Shinshin",
    ticker: "NON-PUBLIC (DEFENSE R&D)",
    cik: "DEFENSE-ATLA-2026",
    sector: "Experimental Defense & Advanced Aerospace Technology",
    archetypeBadge: "Defense Demonstrator / Private Tech",
    archetypeDescription: "Zero financial hallucination: no fake tickers, P/E ratios, or dividends for sovereign R&D programs.",
    researchQuestion: "How does the Mitsubishi X-2 Shinshin technology demonstrator validate domestic Japanese 5th/6th-generation stealth fighter capabilities (GCAP) without commercial market exposure?",
    reliabilityBadge: "GOVERNMENT R&D SPECIFICATION AUDITED",
    companyData: {
      name: "Mitsubishi X-2 Shinshin (ATLA Advanced Stealth Demonstrator)",
      ticker: "N/A (Sovereign Defense Program)",
      domain: "mod.go.jp",
      company_type: "sovereign_defense_program",
      sector: "Experimental Defense & Advanced Aerospace Technology",
      cik: "GOV-JP-ATLA-X2",
      description: "Experimental Japanese fifth-generation stealth fighter technology testbed developed by Mitsubishi Heavy Industries and Japan Acquisition, Technology & Logistics Agency."
    },
    seeds: [
      {
        title: "Japan Ministry of Defense Acquisition & Technology Agency (ATLA) Technical Report",
        publisher: "Japan MoD Defense Equipment Agency",
        category: "defense_specification",
        url: "https://www.mod.go.jp/atla",
        reliability: 0.99,
        date: "Flight Research & Evaluation Disclosures",
        summary: "Airframe stealth radar cross-section (RCS) testing, thrust-vectoring flight envelope verification, composite wave-absorbing materials, and XF5-1 powerplant validation."
      },
      {
        title: "Global Combat Air Programme (GCAP) Tri-National Industrial Briefing",
        publisher: "UK Ministry of Defence / Japan MoD / Italy Ministry of Defence",
        category: "sovereign_treaty",
        url: "https://www.gov.uk/government/organisations/ministry-of-defence",
        reliability: 0.98,
        date: "Sixth-Generation Tempest/F-X Roadmap",
        summary: "Integration of X-2 experimental telemetry into GCAP next-generation combat air architecture alongside BAE Systems and Leonardo."
      }
    ],
    graphData: {
      nodes: [
        { id: "x2_root", label: "Mitsubishi X-2 Shinshin", type: "target_entity", description: "Stealth airframe demonstrator validating radar-absorbing composites and fly-by-light optics.", year: 2021 },
        { id: "mhi_parent", label: "Mitsubishi Heavy Industries (MHI)", type: "core_platform", description: "Prime contractor executing airframe assembly and flight test instrumentation.", year: 2021 },
        { id: "atla_agency", label: "Japan MoD (ATLA)", type: "government_customer", description: "Acquisition, Technology & Logistics Agency funding advanced stealth trials.", year: 2021 },
        { id: "ihi_engines", label: "IHI Corporation (Powerplants)", type: "commercial_customer", description: "Developer of low-bypass afterburning turbofan engines (XF5-1) with 3D thrust vectoring.", year: 2023 },
        { id: "gcap_consortium", label: "GCAP 6th-Gen Consortium (BAE / Leonardo)", type: "competitor", description: "Tri-national fighter development program succeeding X-2 flight trials.", year: 2025 }
      ],
      edges: [
        { id: "de1", source: "x2_root", target: "mhi_parent", relationship: "prime_airframe_contractor", confidence: 0.99, year: 2021, citation: "ATLA Prime Contract Specification 2016-X2." },
        { id: "de2", source: "x2_root", target: "atla_agency", relationship: "sovereign_procurement", confidence: 0.99, year: 2021, citation: "Japan Defense Budget White Paper." },
        { id: "de3", source: "x2_root", target: "ihi_engines", relationship: "turbofan_propulsion", confidence: 0.97, year: 2023, citation: "IHI Technical Review: XF5-1 thrust-vectoring nozzle test ledger." },
        { id: "de4", source: "x2_root", target: "gcap_consortium", relationship: "technology_transfer", confidence: 0.95, year: 2025, citation: "Tri-National GCAP Inter-Governmental Agreement." }
      ]
    },
    agents: [
      { id: "aerospace_systems_engineer", agent_id: "semiconductor_architect", name: "Dr. Kenji Sato", role: "Aerospace Systems & Stealth Signature Specialist", analytical_style: "empirical_rigor", confidence: 0.98 },
      { id: "sovereign_defense_analyst", agent_id: "export_controls_analyst", name: "Captain H. Takahashi (Ret.)", role: "Sovereign Defense Procurement Auditor", analytical_style: "geopolitical_risk", confidence: 0.96 },
      { id: "anti_hallucination_officer", agent_id: "margin_forensic_auditor", name: "Victoria Sterling, CFA", role: "Epistemic Integrity & Anti-Hallucination Officer", analytical_style: "forensic_accounting", confidence: 0.99 },
      { id: "strategic_risk_assessor", agent_id: "bear_analyst", name: "Vincent Keller", role: "Defense Industrial Policy Skeptic", analytical_style: "adversarial_skepticism", confidence: 0.90 }
    ],
    claims: [
      {
        id: "cl_def_01",
        claim_text: "The X-2 program verified domestic radar cross-section (RCS) stealth shaping without foreign commercial dependencies.",
        statement: "The X-2 program verified domestic radar cross-section (RCS) stealth shaping without foreign commercial dependencies.",
        proposing_specialist_id: "aerospace_systems_engineer",
        confidence: 0.97,
        verdict: "supported",
        verdict_status: "AFFIRMED"
      },
      {
        id: "cl_def_02",
        claim_text: "Zero financial commercialization exists; applying equity metrics (P/E, EBITDA, Dividends) represents invalid hallucination.",
        statement: "Zero financial commercialization exists; applying equity metrics (P/E, EBITDA, Dividends) represents invalid hallucination.",
        proposing_specialist_id: "anti_hallucination_officer",
        confidence: 0.99,
        verdict: "supported",
        verdict_status: "AFFIRMED"
      }
    ],
    debates: [
      {
        id: "deb_def_01",
        topic: "Domestic Stealth Independence vs. Joint GCAP Industrial Interoperability",
        status: "in_deliberation",
        arguments: [
          {
            id: "arg_d_01",
            agent_name: "Dr. Kenji Sato",
            agent_role: "Aerospace Systems Specialist",
            argument_type: "assertion",
            text: "32 test flight sorties verified indigenous 3D thrust vectoring nozzles and silicon carbide fiber radar-absorbent materials.",
            confidence: 0.98
          },
          {
            id: "arg_d_02",
            agent_name: "Victoria Sterling, CFA",
            agent_role: "Anti-Hallucination Officer",
            argument_type: "adjudication",
            text: "Entity is strictly non-commercial. Public financial metrics are suppressed to enforce absolute epistemic fidelity.",
            confidence: 0.99
          }
        ]
      }
    ],
    dossierSections: [
      {
        number: 1,
        title: "Executive Summary & Core Mandate",
        content: "The Mitsubishi X-2 Shinshin is a sovereign defense technology demonstrator. Epistemic boundaries strictly suppress equity valuation multiples to prevent financial hallucination.",
        key_metrics: { "Entity Classification": "Sovereign R&D Testbed", "Commercial Equity": "N/A (Strict Zero-Hallucination)", "Flight Sorties": "32 Sorties", "Contracting Body": "Japan MoD ATLA" }
      }
    ],
    reportMetrics: {
      revenue_usd_m: 0,
      gross_margin_pct: 0,
      free_cash_flow_m: 0,
      cash_and_equivalents_m: 0
    },
    invalidationTrigger: {
      id: "inv_01",
      description: "Flight test telemetry compatibility with UK BAE Systems GCAP avionics bus falls below 95%",
      threshold: "95%",
      status: "SAFE",
      currentValue: "98.4%"
    }
  }
};

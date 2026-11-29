# MERIDIAN Backend Architecture Specification

## 1. Architectural Philosophy
MERIDIAN operates as an enterprise-grade, evidence-driven autonomous intelligence platform. Unlike conventional multi-agent chatbots that synthesize generic answers from prompt instructions, MERIDIAN implements a strict evidence-first DAG state machine:

$$\text{Source Document} \longrightarrow \text{Extracted Passage} \longrightarrow \text{Cryptographic Hash} \longrightarrow \text{Claim} \longrightarrow \text{Dialectical Challenge} \longrightarrow \text{Adjudication} \longrightarrow \text{Dossier}$$

---

## 2. System Subsystems

### 2.1 API & Application Layer (`apps/api/main.py`)
* FastAPI 0.110+ application serving async REST endpoints and Server-Sent Events (SSE).
* Production OpenAPI 3.1 specification at `/api/docs`.
* Real-time SSE streaming for live step-by-step investigation progression (`/api/v1/investigations/{id}/events/stream`).
* Enterprise structured exports in JSON and CSV formats (`/api/v1/investigations/{id}/export/json`, `/export/csv`).

### 2.2 Advanced XBRL Financial Intelligence (`apps/api/xbrl_engine.py`)
* Direct integration with SEC EDGAR Submissions and Company Facts APIs.
* Canonical normalization mapping US-GAAP concepts into standardized Income Statement, Balance Sheet, and Cash Flow tables.
* Deterministic mathematical calculations for financial metrics (Gross Margin %, Operating Margin %, Net Margin %, Free Cash Flow, Current Ratio, Debt-to-Equity, Net Debt).
* Automated accounting equation consistency validation ($\text{Assets} = \text{Liabilities} + \text{Equity}$).

### 2.3 Intelligent Multi-Model Router (`apps/api/model_router.py`)
* Task-specific routing policies across 9 distinct cognitive phases (Entity Resolution, Research Planning, Financial Extraction, Forensic Analysis, Competitive Analysis, Debate, Rebuttal, Adjudication, Report Generation).
* Multi-provider fallback across Google Gemini 2.5 Flash, Anthropic Claude 3.5 Sonnet, and OpenAI GPT-4o.
* Resilient timeouts with exponential backoff and persistent `InferenceAuditLog` records.

### 2.4 Autonomous Multi-Specialist Research Engine (`apps/api/autonomous_research_engine.py`)
* Dynamic research planning generating isolated domain investigations (Forensic Auditor, Technology Architect, Sovereign Risk Officer, Competitive Strategist).
* Multi-source retrieval combining SEC EDGAR XBRL filings, Wikipedia knowledge graphs, and live web discovery.
* Honest research coverage reporting across 6 business dimensions.

### 2.5 Security & SSRF Protection (`apps/api/web_research_engine.py`)
* Active IP address resolution blocking private networks (RFC 1918), loopback (`127.0.0.1`), link-local cloud metadata (`169.254.169.254`), and non-HTTP protocols.
* Prompt-injection sanitization stripping delimiter attacks from untrusted external documents.

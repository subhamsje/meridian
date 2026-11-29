# MERIDIAN Backend Production Readiness & Forensic Audit Report

**Date**: November 2026  
**Auditor**: Principal Software Architect & Systems Reliability Engineering  
**Scope**: `apps/api/` (FastAPI, SQLite/PostgreSQL, Multi-Agent Orchestration, XBRL Engine, Web Research, Evidence Claim Pipeline)

---

## 1. Executive Summary

A comprehensive architectural and forensic code audit was conducted on the MERIDIAN backend. MERIDIAN is designed as an autonomous evidence-driven company intelligence platform. The backend provides multi-agent debate, SEC XBRL parsing, multi-source web retrieval, and cryptographic SHA-256 evidence hashing.

The audit identified critical gaps required for production enterprise scaling:
1. **Database Tier**: Currently runs on single-node SQLite by default with manual `ALTER TABLE` in `init_db()`. Production requires PostgreSQL with connection pooling, explicit transaction boundaries, and Alembic migrations.
2. **Security & SSRF Hardening**: Web research retrieval lacked private IP (RFC 1918) filtering and loopback protections when fetching external URLs.
3. **Durable Worker Architecture**: Long-running investigations require resilient queue abstraction and database checkpointing that survives process termination.
4. **Universal Entity Resolution**: Discovered companies must support temporal aliases and strict parent-subsidiary disambiguation.

---

## 2. Capability Classification Matrix

| Subsystem / Capability | Existing Implementation Path | Audit Classification | Finding & Remediation Required |
| :--- | :--- | :--- | :--- |
| **SEC EDGAR XBRL Engine** | `apps/api/xbrl_engine.py` | **VERIFIED OPERATIONAL** | Successfully parses 10-K facts, US-GAAP normalization, deterministic ratios, and accounting equation checks. |
| **Multi-Model Routing** | `apps/api/model_router.py` | **VERIFIED OPERATIONAL** | 9 task-specific routing policies with fallbacks and full inference audit logs. |
| **Autonomous Research Plan** | `apps/api/autonomous_research_engine.py` | **VERIFIED OPERATIONAL** | Dynamic multi-specialist planning and honest coverage auditing. |
| **Management Credibility & Thesis** | `apps/api/management_thesis_engine.py` | **VERIFIED OPERATIONAL** | ≥3 tracked management statements and ≥3 falsifiable invalidation triggers per entity. |
| **Adversarial Debate & Adjudication** | `apps/api/claim_debate_engine.py` | **VERIFIED OPERATIONAL** | Claim challenges, rebuttals, revisions, and judicial rulings with evidence citations. |
| **Durable Execution State Machine** | `apps/api/durable_investigation_orchestrator.py` | **PARTIALLY IMPLEMENTED** | In-memory checkpointing exists; requires multi-worker lease acquisition and heartbeat tracking. |
| **PostgreSQL Database Support** | `apps/api/database.py` | **PARTIALLY IMPLEMENTED** | `psycopg2-binary` supported in driver URL, but lacks Alembic migration directory and pool tuning. |
| **SSRF & URL Fetch Security** | `apps/api/web_research_engine.py` | **PARTIALLY IMPLEMENTED** | Basic timeout handling; needs strict private IP/cloud metadata blocklist. |
| **Temporal Entity Tracking** | `apps/api/company_discovery.py` | **PARTIALLY IMPLEMENTED** | Basic aliases; needs historical profile versioning and thesis invalidation monitoring. |

---

## 3. Dependency Map

```mermaid
graph TD
    Client["Client / Web Frontend"] --> API["FastAPI Main Application (apps/api/main.py)"]
    API --> Auth["Auth & RBAC (auth.py)"]
    API --> Router["Intelligent Model Router (model_router.py)"]
    API --> Discovery["Universal Entity Resolver (company_discovery.py)"]
    API --> Orchestrator["Durable Orchestrator (durable_investigation_orchestrator.py)"]
    
    Orchestrator --> TaskDecomp["Dynamic Task Decomposer (task_decomposer.py)"]
    Orchestrator --> ResEngine["Autonomous Research Engine (autonomous_research_engine.py)"]
    ResEngine --> WebResearch["Live Web Connector (web_research_engine.py)"]
    ResEngine --> XBRLEngine["SEC EDGAR XBRL Engine (xbrl_engine.py)"]
    
    Orchestrator --> SpecRunner["Independent Specialist Runner (specialist_runner.py)"]
    SpecRunner --> Router
    
    Orchestrator --> DebateEngine["Claim-Driven Debate Engine (claim_debate_engine.py)"]
    DebateEngine --> Router
    
    Orchestrator --> Dossier["Investment Dossier Generator (investment_dossier.py)"]
    
    Orchestrator --> DB[(PostgreSQL / SQLite Storage)]
```

---

## 4. Remediation Plan & Execution Priority

1. **Milestone 1**: Alembic migrations setup and PostgreSQL connection pool configuration in `database.py`.
2. **Milestone 2**: SSRF protection in `web_research_engine.py` blocking loopback, RFC 1918, and link-local cloud metadata (`169.254.169.254`).
3. **Milestone 3**: Resilient worker lease management and state-machine transitions in `durable_investigation_orchestrator.py`.
4. **Milestone 4**: Temporal entity history and thesis monitoring in `extended_models.py` and `company_discovery.py`.
5. **Milestone 5**: Full automated regression verification across all 39 tests.

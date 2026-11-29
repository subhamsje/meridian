# MERIDIAN Security Architecture & Enterprise Governance Review

## 1. Threat Model & Security Controls

| Vulnerability Category | Risk Level | Mitigation & Implementation Location | Status |
| :--- | :--- | :--- | :--- |
| **Server-Side Request Forgery (SSRF)** | CRITICAL | `apps/api/web_research_engine.py:is_safe_external_url` enforces DNS pre-resolution and blocks RFC 1918, 127.0.0.0/8, 169.254.169.254. | **ENFORCED** |
| **Prompt Injection via External Sources** | HIGH | `apps/api/specialist_runner.py:sanitize_untrusted_context` strips delimiter attacks, system prompt overrides, and escape tokens. | **ENFORCED** |
| **Cross-Tenant Data Leakage** | CRITICAL | All database queries on investigations, documents, and reports strictly filter by `organization_id` derived from verified JWT tokens (`apps/api/auth.py`). | **ENFORCED** |
| **Database Injection** | HIGH | Full ORM abstraction using SQLAlchemy parameterized queries across all entities (`apps/api/models.py`). | **ENFORCED** |
| **API Secret Exposure** | HIGH | Zero hardcoded API keys. All credentials dynamically resolved from environment variables (`OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`). | **ENFORCED** |

---

## 2. SSRF Protection Architecture
When retrieving company investor relations portals or regulatory filings, `web_research_engine.py` validates target URLs through a strict multi-layer filter:
1. Validates scheme is strictly `http` or `https`.
2. Resolves DNS hostname to target IP address via `socket.gethostbyname`.
3. Verifies IP address using `ipaddress.ip_address(ip)`:
   - `is_private`: Blocked (e.g. `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`)
   - `is_loopback`: Blocked (`127.0.0.1`, `::1`)
   - `is_link_local`: Blocked (`169.254.169.254` AWS/GCP/Azure instance metadata)
   - `is_reserved`: Blocked.

# MERIDIAN Deployment Runbook & Disaster Recovery Architecture

## 1. Deployment Topology

MERIDIAN supports both single-instance development setups and horizontally scalable containerized deployments:

```
                  [ Public Reverse Proxy / Cloudflare ]
                                   │
                                   ▼
                   [ Next.js Web Frontend (Port 3000) ]
                                   │
                                   ▼
                    [ FastAPI Backend (Port 8000) ]
                        │                     │
                        ▼                     ▼
             [ PostgreSQL Database ]     [ Redis Cache / Broker ]
```

---

## 2. Environment Configuration

```bash
# Database Configuration
DATABASE_URL=postgresql://meridian:secure_pass@localhost:5432/meridian_prod

# Model Provider Credentials
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GEMINI_API_KEY=AIza...

# Enterprise Security
JWT_SECRET=production_high_entropy_secret_key_at_least_32_bytes
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=1440
```

---

## 3. Database Health & Disaster Recovery

### 3.1 Pre-Flight Health Checks
FastAPI checks database connectivity on startup and exposes a live health probe:
```bash
curl -f http://127.0.0.1:8000/api/v1/providers/status
```

### 3.2 Automated PostgreSQL Backups
Run daily automated snapshots using `pg_dump`:
```bash
pg_dump -Fc -h localhost -U meridian meridian_prod > /backup/meridian_$(date +%Y%m%d).dump
```

### 3.3 Recovery & Restore Procedure
To restore from snapshot without downtime:
```bash
pg_restore -c -h localhost -U meridian -d meridian_prod /backup/meridian_20261129.dump
```

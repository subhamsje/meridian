"""
MERIDIAN Autonomous Corporate Intelligence Models
Extends the core data model with:
1. Hypothesis & Competing Explanations Engine
2. Management Credibility & Guidance Tracker
3. Investment Thesis & Invalidation Conditions Engine
4. Corporate Knowledge Graph & Temporal Timeline Entities
5. Financial Anomaly & Discrepancy Detection
6. Continuous Monitoring Watchlists & Early-Warning Alerts
"""

import uuid
from datetime import datetime
from sqlalchemy import (
    Column, String, Text, Float, Integer, Boolean, DateTime, ForeignKey, JSON
)
from sqlalchemy.orm import relationship
from database import Base

class CorporateHypothesis(Base):
    __tablename__ = "corporate_hypotheses"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    investigation_id = Column(String(36), ForeignKey("investigations.id", ondelete="CASCADE"), nullable=True, index=True)
    statement = Column(Text, nullable=False) # e.g. "Growth is driven by hyperscaler capex pull-forward rather than enterprise software adoption"
    category = Column(String(50), nullable=False) # demand_sustainability, margin_durability, technical_moat, accounting_quality, competitive_erosion
    originating_agent_role = Column(String(100), nullable=False)
    status = Column(String(50), default="evaluating") # supported, partially_supported, weakly_supported, contradicted, unresolved, not_assessable
    confidence_score = Column(Float, default=0.75) # 0.0 to 1.0
    supporting_evidence_ids = Column(JSON, default=list)
    contradictory_evidence_ids = Column(JSON, default=list)
    related_claim_ids = Column(JSON, default=list)
    research_questions = Column(JSON, default=list)
    adjudication_rationale = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    company = relationship("Company")
    investigation = relationship("Investigation")

class ManagementStatement(Base):
    __tablename__ = "management_statements"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    speaker_name = Column(String(150), nullable=False)
    speaker_role = Column(String(100), nullable=False) # CEO, CFO, COO
    verbatim_quote = Column(Text, nullable=False)
    source_document = Column(String(255), nullable=False) # Q3 2026 Earnings Call, FY2025 10-K
    source_url = Column(String(500), nullable=True)
    statement_date = Column(DateTime, nullable=False)
    statement_category = Column(String(50), nullable=False) # margin_guidance, capex_commitment, product_launch, debt_repayment, revenue_target
    target_metric = Column(String(100), nullable=False) # Gross Margin, Free Cash Flow, Shipment Timeline
    target_value = Column(String(100), nullable=True) # "75.0%", "$500M", "H2 2026"
    target_period = Column(String(50), nullable=True) # FY2026, Q4 2026
    actual_outcome = Column(Text, nullable=True)
    outcome_status = Column(String(50), default="pending") # achieved, partially_achieved, missed, revised, pending, not_assessable
    variance_percentage = Column(Float, nullable=True)
    credibility_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")

class InvestmentThesis(Base):
    __tablename__ = "investment_theses"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    investigation_id = Column(String(36), ForeignKey("investigations.id", ondelete="CASCADE"), nullable=True, index=True)
    thesis_title = Column(String(255), nullable=False)
    core_thesis = Column(Text, nullable=False)
    time_horizon = Column(String(50), default="3-5 Years")
    conviction_status = Column(String(50), default="high_conviction") # high_conviction, neutral, weakened, invalidated
    key_assumptions = Column(JSON, default=list) # Critical assumptions required for thesis validity
    invalidation_triggers = Column(JSON, default=list) # Observable conditions that would disprove thesis
    supporting_claim_ids = Column(JSON, default=list)
    contrary_indicators_detected = Column(JSON, default=list)
    invalidation_score = Column(Float, default=0.15) # 0.0 (safe) to 1.0 (invalidated)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    company = relationship("Company")
    investigation = relationship("Investigation")

class CorporateEntityRelationship(Base):
    __tablename__ = "corporate_entity_relationships"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    source_entity_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    target_entity_name = Column(String(255), nullable=False)
    target_entity_ticker = Column(String(20), nullable=True)
    target_entity_category = Column(String(50), nullable=False) # supplier, customer, competitor, partner, subsidiary, regulator
    relationship_type = Column(String(50), nullable=False) # sole_source_supplier, hyperscaler_customer, direct_competitor, joint_venture, packaging_partner
    description = Column(Text, nullable=False)
    materiality = Column(String(50), default="high") # critical, high, medium, low
    verification_status = Column(String(50), default="verified_disclosure") # verified_disclosure, reported, inferred
    source_reference = Column(String(255), nullable=True)
    evidence_item_id = Column(String(36), ForeignKey("evidence_items.id", ondelete="SET NULL"), nullable=True)
    valid_from = Column(String(50), nullable=True) # ISO Date or Year e.g. "2021-01-01"
    valid_until = Column(String(50), nullable=True) # ISO Date or Year, NULL if active
    historical_status = Column(String(50), default="active") # active, terminated, disputed
    start_period = Column(String(50), nullable=True)
    end_period = Column(String(50), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    source_company = relationship("Company", foreign_keys=[source_entity_id])
    evidence_item = relationship("EvidenceItem")

class FinancialAnomalyRecord(Base):
    __tablename__ = "financial_anomaly_records"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    anomaly_category = Column(String(50), nullable=False) # revenue_vs_receivables, cashflow_divergence, inventory_build, margin_decoupling, footnote_restatement
    affected_metrics = Column(JSON, default=list)
    severity = Column(String(50), default="high") # critical, high, moderate, low
    confidence_score = Column(Float, default=0.88)
    discrepancy_narrative = Column(Text, nullable=False)
    mathematical_proof = Column(Text, nullable=True) # Deterministic calculation trace
    detection_method = Column(String(100), default="deterministic_ratio_and_footnote_audit")
    source_citation = Column(String(255), nullable=True)
    resolution_status = Column(String(50), default="open") # open, investigated, explained_by_management, substantiated_discrepancy
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")

class CompanyWatchlist(Base):
    __tablename__ = "company_watchlists"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id = Column(String(36), ForeignKey("organizations.id", ondelete="CASCADE"), nullable=False, index=True)
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    monitoring_scope = Column(JSON, default=lambda: ["sec_filings", "capex_commitments", "guidance_updates", "management_turnover"])
    alert_frequency = Column(String(50), default="immediate_material") # immediate_material, daily_digest, weekly_radar
    is_active = Column(Boolean, default=True)
    last_monitored_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    organization = relationship("Organization")
    company = relationship("Company")

class EarlyWarningAlert(Base):
    __tablename__ = "early_warning_alerts"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    watchlist_id = Column(String(36), ForeignKey("company_watchlists.id", ondelete="CASCADE"), nullable=False, index=True)
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    alert_title = Column(String(255), nullable=False)
    material_change_type = Column(String(50), nullable=False) # guidance_miss, unexpected_capex_jump, customer_churn_signal, export_restriction, auditor_departure
    impact_assessment = Column(Text, nullable=False)
    suggested_investigation_mandate = Column(Text, nullable=False)
    evidence_source_url = Column(String(500), nullable=True)
    is_dismissed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    watchlist = relationship("CompanyWatchlist")
    company = relationship("Company")

# Alias for InstitutionalAlert requirement
InstitutionalAlert = EarlyWarningAlert


# ==============================================================================
# PHASE 2: SEC EDGAR XBRL & NORMALIZED FINANCIAL INTELLIGENCE ENTITIES
# ==============================================================================

class XBRLCompanyFact(Base):
    __tablename__ = "xbrl_company_facts"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    cik = Column(String(10), nullable=False, index=True)
    taxonomy = Column(String(50), nullable=False, default="us-gaap") # us-gaap, dei, ifrs-full
    concept = Column(String(255), nullable=False, index=True)
    canonical_concept = Column(String(100), nullable=True, index=True) # revenue, gross_profit, operating_income
    unit = Column(String(50), nullable=False, default="USD")
    value = Column(Float, nullable=False)
    form = Column(String(20), nullable=False, index=True) # 10-K, 10-Q, 10-K/A
    fiscal_year = Column(Integer, nullable=True, index=True)
    fiscal_period = Column(String(10), nullable=True) # FY, Q1, Q2, Q3, Q4
    start_date = Column(String(50), nullable=True)
    end_date = Column(String(50), nullable=True)
    filing_date = Column(String(50), nullable=True)
    accession_number = Column(String(50), nullable=True, index=True)
    is_restated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")


class NormalizedFinancialStatement(Base):
    __tablename__ = "normalized_financial_statements"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    statement_type = Column(String(50), nullable=False, index=True) # income_statement, balance_sheet, cash_flow
    form = Column(String(20), nullable=False) # 10-K, 10-Q
    fiscal_year = Column(Integer, nullable=False, index=True)
    fiscal_period = Column(String(10), nullable=False) # FY, Q1, Q2, Q3
    filing_date = Column(String(50), nullable=True)
    accession_number = Column(String(50), nullable=True)
    line_items = Column(JSON, default=dict) # canonical normalized dictionary of values and concepts
    is_audited = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")


class FinancialRatioRecord(Base):
    __tablename__ = "financial_ratio_records"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    fiscal_year = Column(Integer, nullable=False, index=True)
    fiscal_period = Column(String(10), nullable=False) # FY, Q1, Q2, Q3
    ratio_category = Column(String(50), nullable=False) # profitability, liquidity, solvency, growth, returns
    ratio_name = Column(String(100), nullable=False, index=True) # gross_margin_pct, current_ratio, roe_pct
    value = Column(Float, nullable=False)
    formula = Column(String(255), nullable=False)
    supporting_facts = Column(JSON, default=list) # SEC accession numbers and concepts
    validation_status = Column(String(50), default="verified_gaap") # verified_gaap, derived, partial_data
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")


# ==============================================================================
# PHASE 3: INTERACTIVE AGENT INTERVIEW & ANALYST INTERVENTION ENTITIES
# ==============================================================================

class AgentInterviewSession(Base):
    __tablename__ = "agent_interview_sessions"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    investigation_id = Column(String(36), ForeignKey("investigations.id", ondelete="CASCADE"), nullable=False, index=True)
    specialist_task_id = Column(String(36), ForeignKey("specialist_tasks.id", ondelete="SET NULL"), nullable=True, index=True)
    specialist_role = Column(String(100), nullable=False, index=True)
    status = Column(String(50), default="active") # active, archived
    created_at = Column(DateTime, default=datetime.utcnow)

    investigation = relationship("Investigation")
    messages = relationship("AgentInterviewMessage", back_populates="session", cascade="all, delete-orphan", order_by="AgentInterviewMessage.timestamp")


class AgentInterviewMessage(Base):
    __tablename__ = "agent_interview_messages"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    session_id = Column(String(36), ForeignKey("agent_interview_sessions.id", ondelete="CASCADE"), nullable=False, index=True)
    sender = Column(String(50), nullable=False) # user, specialist
    content = Column(Text, nullable=False)
    supporting_evidence_ids = Column(JSON, default=list)
    referenced_claim_ids = Column(JSON, default=list)
    tokens_consumed = Column(Integer, default=0)
    timestamp = Column(DateTime, default=datetime.utcnow)

    session = relationship("AgentInterviewSession", back_populates="messages")


# ==============================================================================
# PHASE 5: CONTINUOUS SURVEILLANCE, THESIS VERSIONING & INSTITUTIONAL MEMORY
# ==============================================================================

class MonitoringEvent(Base):
    __tablename__ = "monitoring_events"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    watchlist_id = Column(String(36), ForeignKey("company_watchlists.id", ondelete="SET NULL"), nullable=True, index=True)
    event_type = Column(String(50), nullable=False, index=True) # sec_filing, press_release, insider_trade, guidance_revision, litigation
    filing_type = Column(String(20), nullable=True, index=True) # 8-K, 10-Q, 10-K, Form 4, PR
    headline = Column(String(255), nullable=False)
    source_url = Column(String(500), nullable=True)
    raw_payload = Column(JSON, default=dict)
    sha256_hash = Column(String(64), nullable=False, index=True)
    processed = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.utcnow, index=True)

    company = relationship("Company")
    watchlist = relationship("CompanyWatchlist")


class InvestmentThesisVersion(Base):
    __tablename__ = "investment_thesis_versions"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    thesis_id = Column(String(36), ForeignKey("investment_theses.id", ondelete="CASCADE"), nullable=False, index=True)
    version_number = Column(Integer, nullable=False, default=1)
    thesis_title = Column(String(255), nullable=False)
    core_thesis = Column(Text, nullable=False)
    conviction_status = Column(String(50), nullable=False) # high_conviction, neutral, weakened, invalidated
    invalidation_score = Column(Float, default=0.15)
    key_assumptions = Column(JSON, default=list)
    invalidation_triggers = Column(JSON, default=list)
    change_reason = Column(Text, nullable=False) # Explanation of trigger breach or thesis evolution
    triggering_event_id = Column(String(36), ForeignKey("monitoring_events.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    thesis = relationship("InvestmentThesis")
    triggering_event = relationship("MonitoringEvent")


class InstitutionalMemoryRecord(Base):
    __tablename__ = "institutional_memory_records"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    investigation_id = Column(String(36), ForeignKey("investigations.id", ondelete="SET NULL"), nullable=True, index=True)
    record_type = Column(String(50), nullable=False, index=True) # established_fact, past_projection, invalidated_assumption, source_reputation
    entity_key = Column(String(100), nullable=False, index=True)
    summary = Column(Text, nullable=False)
    prior_value = Column(String(100), nullable=True)
    realized_value = Column(String(100), nullable=True)
    accuracy_score = Column(Float, nullable=True) # 0.0 to 1.0 calibration
    supporting_citations = Column(JSON, default=list)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")
    investigation = relationship("Investigation")


class InsiderTransaction(Base):
    __tablename__ = "insider_transactions"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    company_id = Column(String(36), ForeignKey("companies.id", ondelete="CASCADE"), nullable=False, index=True)
    reporting_owner = Column(String(200), nullable=False)
    officer_title = Column(String(100), nullable=True) # CEO, CFO, Director, 10% Owner
    transaction_date = Column(DateTime, nullable=False, default=datetime.utcnow)
    transaction_code = Column(String(10), nullable=False) # P (Purchase), S (Sale), M (Option Exercise), etc.
    is_rule_10b5_1 = Column(Boolean, default=False)
    shares_transacted = Column(Float, nullable=False)
    price_per_share = Column(Float, nullable=False)
    total_value_usd = Column(Float, nullable=False)
    shares_owned_following = Column(Float, nullable=True)
    sec_filing_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    company = relationship("Company")


class WebhookSubscription(Base):
    __tablename__ = "webhook_subscriptions"
    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    organization_id = Column(String(36), nullable=False, default="default-org", index=True)
    url = Column(String(500), nullable=False)
    secret_token = Column(String(255), nullable=True) # HMAC-SHA256 signature secret
    event_types = Column(JSON, default=list) # e.g. ["thesis.invalidation_breached", "investigation.completed"]
    service_type = Column(String(50), default="generic_rest") # generic_rest, slack, msteams
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    last_dispatched_at = Column(DateTime, nullable=True)





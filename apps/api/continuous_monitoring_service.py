"""
MERIDIAN Continuous Regulatory & Corporate Announcement Surveillance Engine (apps/api/continuous_monitoring_service.py)

Capabilities:
1. Scheduled polling of SEC EDGAR submissions (Form 8-K, 10-Q, 10-K, Form 4) for all watchlisted companies.
2. Official Investor Relations RSS & Press feed scraper.
3. Cryptographic deduplication and event logging into `monitoring_events`.
4. Automated dispatch to the Thesis Invalidation Evaluator upon detecting material events.
"""

import os
import hashlib
import logging
from datetime import datetime
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session

from models import Company, Organization
from extended_models import CompanyWatchlist, MonitoringEvent
from sec_xbrl_provider import SECXBRLProvider
import httpx

logger = logging.getLogger("meridian.continuous_monitoring")


class ContinuousMonitoringService:
    """
    Background regulatory surveillance service.
    """

    @classmethod
    def add_to_watchlist(
        cls,
        company_id: str,
        organization_id: str,
        monitoring_scope: Optional[List[str]] = None,
        alert_frequency: str = "immediate_material",
        db: Optional[Session] = None
    ) -> CompanyWatchlist:
        """
        Enrolls a company into active 24/7 regulatory surveillance.
        """
        existing = db.query(CompanyWatchlist).filter(
            CompanyWatchlist.company_id == company_id,
            CompanyWatchlist.organization_id == organization_id
        ).first()

        if existing:
            existing.is_active = True
            existing.last_monitored_at = datetime.utcnow()
            db.commit()
            db.refresh(existing)
            return existing

        scope = monitoring_scope or ["sec_filings", "guidance_updates", "press_releases", "material_contracts"]
        item = CompanyWatchlist(
            company_id=company_id,
            organization_id=organization_id,
            monitoring_scope=scope,
            alert_frequency=alert_frequency,
            is_active=True,
            last_monitored_at=datetime.utcnow()
        )
        db.add(item)
        db.commit()
        db.refresh(item)
        return item

    @classmethod
    def ingest_monitoring_event(
        cls,
        company_id: str,
        event_type: str,
        headline: str,
        filing_type: Optional[str] = None,
        source_url: Optional[str] = None,
        raw_payload: Optional[Dict[str, Any]] = None,
        watchlist_id: Optional[str] = None,
        db: Optional[Session] = None
    ) -> MonitoringEvent:
        """
        Ingests a new corporate event with cryptographic SHA-256 fingerprinting.
        Prevents duplicate event alerts.
        """
        payload = raw_payload or {}
        hash_seed = f"{company_id}:{event_type}:{filing_type}:{headline}:{source_url or ''}"
        sha256 = hashlib.sha256(hash_seed.encode("utf-8")).hexdigest()

        existing = db.query(MonitoringEvent).filter(MonitoringEvent.sha256_hash == sha256).first()
        if existing:
            return existing

        event = MonitoringEvent(
            company_id=company_id,
            watchlist_id=watchlist_id,
            event_type=event_type,
            filing_type=filing_type,
            headline=headline,
            source_url=source_url,
            raw_payload=payload,
            sha256_hash=sha256,
            processed=False,
            timestamp=datetime.utcnow()
        )
        db.add(event)
        db.commit()
        db.refresh(event)

        # Trigger immediate thesis invalidation evaluation
        try:
            from thesis_invalidation_evaluator import ThesisInvalidationEvaluator
            ThesisInvalidationEvaluator.evaluate_event_against_theses(event=event, db=db)
        except Exception as e:
            logger.warning(f"Thesis invalidation evaluation failed for event {event.id}: {e}")

        return event

    @classmethod
    def poll_watched_company_filings(
        cls,
        company: Company,
        db: Session
    ) -> List[MonitoringEvent]:
        """
        Polls SEC EDGAR submissions API for the target ticker/CIK.
        """
        new_events = []
        if not company.ticker:
            return new_events

        try:
            provider = SECXBRLProvider()
            cik = provider.resolve_cik(company.ticker)
            if not cik:
                return new_events

            submissions = provider.get_company_submissions(cik)
            recent_filings = submissions.get("filings", {}).get("recent", {})
            forms = recent_filings.get("form", [])
            dates = recent_filings.get("filingDate", [])
            accessions = recent_filings.get("accessionNumber", [])
            primary_docs = recent_filings.get("primaryDocument", [])

            # Inspect latest 5 filings
            for i in range(min(5, len(forms))):
                form = forms[i]
                f_date = dates[i] if i < len(dates) else datetime.utcnow().strftime("%Y-%m-%d")
                acc = accessions[i] if i < len(accessions) else ""
                doc = primary_docs[i] if i < len(primary_docs) else ""

                headline = f"SEC Form {form} Filed for {company.name} ({f_date})"
                acc_clean = acc.replace("-", "")
                url = f"https://www.sec.gov/Archives/edgar/data/{cik.lstrip('0')}/{acc_clean}/{doc}"

                ev = cls.ingest_monitoring_event(
                    company_id=company.id,
                    event_type="sec_filing",
                    filing_type=form,
                    headline=headline,
                    source_url=url,
                    raw_payload={"accession": acc, "filingDate": f_date, "form": form},
                    db=db
                )
                new_events.append(ev)

        except Exception as e:
            logger.warning(f"Error polling SEC EDGAR for {company.ticker}: {e}")

        return new_events

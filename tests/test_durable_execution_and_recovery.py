import pytest
import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "../apps/api")))

from fastapi.testclient import TestClient
from main import app
from database import SessionLocal, set_tenant_context, get_tenant_context
from models import Investigation, Company, Organization, User, InvestigationExecution
from distributed_worker import DurableTaskDispatcher, TaskCheckpoint

client = TestClient(app)

@pytest.fixture
def auth_context():
    db = SessionLocal()
    # Check or create default org
    org = db.query(Organization).filter(Organization.slug == "test-durable-org").first()
    if not org:
        org = Organization(
            name="Durable Test Org",
            slug="test-durable-org",
            tier="enterprise"
        )
        db.add(org)
        db.commit()
        db.refresh(org)

    company = db.query(Company).filter(Company.ticker == "DUR_CORP").first()
    if not company:
        company = Company(
            name="Durable Test Corp",
            ticker="DUR_CORP",
            description="Testing durable distributed execution",
            sector="Technology"
        )
        db.add(company)
        db.commit()
        db.refresh(company)

    investigation = db.query(Investigation).filter(Investigation.company_id == company.id).first()
    if not investigation:
        investigation = Investigation(
            organization_id=org.id,
            company_id=company.id,
            title="Durable Execution Lifecycle Investigation",
            status="in_progress"
        )
        db.add(investigation)
        db.commit()
        db.refresh(investigation)
    else:
        investigation.status = "in_progress"
        db.commit()

    exec_rec = db.query(InvestigationExecution).filter(InvestigationExecution.investigation_id == investigation.id).first()
    if not exec_rec:
        exec_rec = InvestigationExecution(
            investigation_id=investigation.id,
            execution_type="autonomous_full",
            status="in_progress",
            current_stage="01_initialization",
            model_name="gpt-4o-mini"
        )
        db.add(exec_rec)
        db.commit()
        db.refresh(exec_rec)
    else:
        exec_rec.status = "in_progress"
        db.commit()

    inv_id = investigation.id
    db.close()
    return inv_id


def test_investigation_lifecycle_pause_resume_cancel(auth_context):
    inv_id = auth_context

    # 1. Pause
    resp_pause = client.post(f"/api/v1/investigations/{inv_id}/pause")
    assert resp_pause.status_code == 200
    data_pause = resp_pause.json()
    assert data_pause["status"] == "paused"
    assert data_pause["investigation_id"] == inv_id

    # Check direct DB status
    db = SessionLocal()
    inv = db.query(Investigation).filter(Investigation.id == inv_id).first()
    assert inv.status == "paused"
    db.close()

    # 2. Resume
    resp_resume = client.post(f"/api/v1/investigations/{inv_id}/resume")
    assert resp_resume.status_code == 200
    data_resume = resp_resume.json()
    assert data_resume["status"] in ["running", "resuming_in_background"]
    assert data_resume["investigation_id"] == inv_id

    # 3. Cancel
    resp_cancel = client.post(f"/api/v1/investigations/{inv_id}/cancel")
    assert resp_cancel.status_code == 200
    data_cancel = resp_cancel.json()
    assert data_cancel["status"] == "cancelled"

    # Check direct DB status
    db = SessionLocal()
    inv_after = db.query(Investigation).filter(Investigation.id == inv_id).first()
    assert inv_after.status == "cancelled"
    db.close()


def test_stage_checkpoints_recording_and_retrieval(auth_context):
    inv_id = auth_context

    # Clear prior checkpoints in test dispatcher memory
    DurableTaskDispatcher._in_memory_checkpoints[inv_id] = []

    # Record 3 sequential stage checkpoints
    for idx, stage in enumerate(DurableTaskDispatcher.STAGES_ORDER[:3]):
        DurableTaskDispatcher.record_stage_checkpoint(
            execution_id=f"exec-{inv_id}",
            investigation_id=inv_id,
            stage=stage,
            progress=(idx + 1) * 20,
            claims_count=idx + 1,
            tokens=150 * (idx + 1),
            cost=0.003 * (idx + 1),
            payload={"processed_nodes": 5, "stage_name": stage},
        )

    # Fetch checkpoints via API
    resp_checkpoints = client.get(f"/api/v1/investigations/{inv_id}/checkpoints")
    assert resp_checkpoints.status_code == 200
    checkpoints = resp_checkpoints.json()
    assert isinstance(checkpoints, list)
    assert len(checkpoints) >= 3
    stages_in_resp = [c["stage"] for c in checkpoints]
    assert DurableTaskDispatcher.STAGES_ORDER[0] in stages_in_resp
    assert DurableTaskDispatcher.STAGES_ORDER[1] in stages_in_resp
    assert DurableTaskDispatcher.STAGES_ORDER[2] in stages_in_resp


def test_simulated_crash_recovery_resumes_from_checkpoint(auth_context):
    inv_id = auth_context

    # Reset in-memory checkpoints
    DurableTaskDispatcher._in_memory_checkpoints[inv_id] = []

    # 1. Simulate a run that progressed through stages 0 and 1, then crashed at stage 2
    for idx, stage in enumerate(DurableTaskDispatcher.STAGES_ORDER[:2]):
        DurableTaskDispatcher.record_stage_checkpoint(
            execution_id=f"exec-{inv_id}",
            investigation_id=inv_id,
            stage=stage,
            progress=(idx + 1) * 15,
            claims_count=2,
            tokens=200,
            cost=0.004,
            payload={"precomputed": True},
        )

    # Verify latest checkpoint before crash recovery
    checkpoints = DurableTaskDispatcher.get_checkpoints(inv_id)
    assert len(checkpoints) == 2
    assert checkpoints[-1]["stage"] == DurableTaskDispatcher.STAGES_ORDER[1]

    # 2. Run resume worker directly (simulating crash recovery worker picking up job)
    result = DurableTaskDispatcher._run_resumed_worker(inv_id, from_stage=DurableTaskDispatcher.STAGES_ORDER[1])
    assert result["status"] == "completed"
    assert result["progress_percentage"] == 100

    # 3. Verify final investigation status reached completed
    db = SessionLocal()
    inv = db.query(Investigation).filter(Investigation.id == inv_id).first()
    assert inv.status == "completed"
    db.close()


def test_tenant_context_isolation():
    set_tenant_context("tenant-corp-xyz")
    assert get_tenant_context() == "tenant-corp-xyz"

    set_tenant_context(None)
    assert get_tenant_context() is None

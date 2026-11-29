import os
from contextvars import ContextVar
from typing import Optional
from sqlalchemy import create_engine, text, event
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import QueuePool, NullPool
from models import Base

DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "meridian.db")
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_FILE}")

# ContextVar to hold active tenant/organization context for row-level isolation
current_tenant_id: ContextVar[Optional[str]] = ContextVar("current_tenant_id", default=None)

# Configure enterprise connection pooling for PostgreSQL vs SQLite
if DATABASE_URL.startswith("postgresql"):
    engine = create_engine(
        DATABASE_URL,
        poolclass=QueuePool,
        pool_size=20,
        max_overflow=10,
        pool_timeout=30,
        pool_recycle=1800,
        pool_pre_ping=True,
        echo=False
    )
elif DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False, "timeout": 30.0},
        poolclass=NullPool if ":memory:" in DATABASE_URL else None,
        echo=False
    )

    # Enable WAL mode for high concurrency in SQLite
    @event.listens_for(engine, "connect")
    def set_sqlite_pragma(dbapi_connection, connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA journal_mode=WAL")
        cursor.execute("PRAGMA synchronous=NORMAL")
        cursor.close()
else:
    engine = create_engine(DATABASE_URL, echo=False)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def set_tenant_context(tenant_id: Optional[str]) -> None:
    """Sets the active organization/tenant context for row-level isolation."""
    current_tenant_id.set(tenant_id)

def get_tenant_context() -> Optional[str]:
    """Retrieves the active organization/tenant context."""
    return current_tenant_id.get()

def check_db_health() -> bool:
    """Verifies live database connectivity via active pre-ping."""
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
        return True
    except Exception:
        return False

def init_db():
    Base.metadata.create_all(bind=engine)
    
    # Apply pending Alembic migrations if running against PostgreSQL
    if DATABASE_URL.startswith("postgresql") or DATABASE_URL.startswith("postgres"):
        try:
            from alembic.config import Config
            from alembic import command
            alembic_ini_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "alembic.ini")
            if os.path.exists(alembic_ini_path):
                alembic_cfg = Config(alembic_ini_path)
                alembic_cfg.set_main_option("sqlalchemy.url", DATABASE_URL)
                command.upgrade(alembic_cfg, "head")
        except Exception as e:
            # Non-blocking migration warning in container or test envs
            print(f"[meridian:database] Alembic migration notice: {e}")

    # Ensure backward-compatible column migrations for SQLite
    if DATABASE_URL.startswith("sqlite"):
        with engine.connect() as conn:
            # Investigation table migrations
            for col_name, col_type in [
                ("scenario_prompt", "TEXT"),
                ("debate_mode", "VARCHAR(50) DEFAULT 'adversarial'"),
                ("target_agents_count", "INTEGER DEFAULT 6"),
                ("target_rounds_count", "INTEGER DEFAULT 6"),
                ("simulation_state", "JSON DEFAULT '{}'"),
                ("source_metadata", "JSON DEFAULT '[]'")
            ]:
                try:
                    conn.execute(text(f"ALTER TABLE investigations ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

            # Claim table migrations for first-class claim system
            for col_name, col_type in [
                ("execution_id", "VARCHAR(36)"),
                ("specialist_task_id", "VARCHAR(100)"),
                ("materiality", "VARCHAR(50) DEFAULT 'high'"),
                ("status", "VARCHAR(50) DEFAULT 'proposed'"),
                ("assumptions", "JSON DEFAULT '[]'"),
                ("calculations", "JSON DEFAULT '{}'"),
                ("time_period", "VARCHAR(100)"),
                ("contradictory_evidence_ids", "JSON DEFAULT '[]'"),
                ("revision_count", "INTEGER DEFAULT 0")
            ]:
                try:
                    conn.execute(text(f"ALTER TABLE claims ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

            # Claim revision column migrations for dialectical concessions
            for col_name, col_type in [
                ("revision_type", "VARCHAR(50) DEFAULT 'defend_with_evidence'"),
                ("confidence_delta", "FLOAT DEFAULT 0.0")
            ]:
                try:
                    conn.execute(text(f"ALTER TABLE claim_revisions ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

            # AgentInterviewMessage column migrations
            for col_name, col_type in [
                ("tokens_consumed", "INTEGER DEFAULT 0")
            ]:
                try:
                    conn.execute(text(f"ALTER TABLE agent_interview_messages ADD COLUMN {col_name} {col_type}"))
                    conn.commit()
                except Exception:
                    pass

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

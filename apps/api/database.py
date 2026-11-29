import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import QueuePool, NullPool
from models import Base

DB_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "meridian.db")
DATABASE_URL = os.getenv("DATABASE_URL", f"sqlite:///{DB_FILE}")

# Configure enterprise connection pooling for PostgreSQL vs SQLite
if DATABASE_URL.startswith("postgresql"):
    engine = create_engine(
        DATABASE_URL,
        poolclass=QueuePool,
        pool_size=10,
        max_overflow=20,
        pool_timeout=30,
        pool_recycle=1800,
        pool_pre_ping=True,
        echo=False
    )
elif DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
        poolclass=NullPool if ":memory:" in DATABASE_URL else None,
        echo=False
    )
else:
    engine = create_engine(DATABASE_URL, echo=False)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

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

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

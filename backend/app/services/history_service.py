import json
import sqlite3
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parents[2]
DATA_DIR = BASE_DIR / "data"
DB_PATH = DATA_DIR / "resume_history.db"


@dataclass
class ResumeVersionRecord:
    id: int
    title: str
    job_role: str | None
    job_description: str | None
    resume_text: str
    analysis_snapshot: dict | None
    created_at: str
    updated_at: str


def _get_connection() -> sqlite3.Connection:
    DATA_DIR.mkdir(parents=True, exist_ok=True)
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_history_store() -> None:
    with _get_connection() as connection:
      connection.execute(
          """
          CREATE TABLE IF NOT EXISTS resume_versions (
              id INTEGER PRIMARY KEY AUTOINCREMENT,
              title TEXT NOT NULL,
              job_role TEXT,
              job_description TEXT,
              resume_text TEXT NOT NULL,
              analysis_snapshot TEXT,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL
          )
          """
      )
      connection.commit()


def save_resume_version(
    *,
    title: str,
    job_role: str | None,
    job_description: str | None,
    resume_text: str,
    analysis_snapshot: dict | None,
) -> ResumeVersionRecord:
    initialize_history_store()
    now = datetime.now(timezone.utc).isoformat()
    analysis_json = json.dumps(analysis_snapshot) if analysis_snapshot else None

    with _get_connection() as connection:
        cursor = connection.execute(
            """
            INSERT INTO resume_versions (
                title, job_role, job_description, resume_text,
                analysis_snapshot, created_at, updated_at
            )
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (title, job_role, job_description, resume_text, analysis_json, now, now),
        )
        version_id = cursor.lastrowid
        connection.commit()

    return get_resume_version(version_id)


def list_resume_versions() -> list[ResumeVersionRecord]:
    initialize_history_store()
    with _get_connection() as connection:
        rows = connection.execute(
            """
            SELECT id, title, job_role, job_description, resume_text,
                   analysis_snapshot, created_at, updated_at
            FROM resume_versions
            ORDER BY updated_at DESC
            """
        ).fetchall()

    return [_row_to_version(row) for row in rows]


def get_resume_version(version_id: int) -> ResumeVersionRecord:
    initialize_history_store()
    with _get_connection() as connection:
        row = connection.execute(
            """
            SELECT id, title, job_role, job_description, resume_text,
                   analysis_snapshot, created_at, updated_at
            FROM resume_versions
            WHERE id = ?
            """,
            (version_id,),
        ).fetchone()

    if row is None:
        raise ValueError("Version not found.")

    return _row_to_version(row)


def delete_resume_version(version_id: int) -> None:
    initialize_history_store()
    with _get_connection() as connection:
        cursor = connection.execute(
            "DELETE FROM resume_versions WHERE id = ?",
            (version_id,),
        )
        connection.commit()
        if cursor.rowcount == 0:
            raise ValueError("Version not found.")


def _row_to_version(row: sqlite3.Row) -> ResumeVersionRecord:
    return ResumeVersionRecord(
        id=row["id"],
        title=row["title"],
        job_role=row["job_role"],
        job_description=row["job_description"],
        resume_text=row["resume_text"],
        analysis_snapshot=json.loads(row["analysis_snapshot"]) if row["analysis_snapshot"] else None,
        created_at=row["created_at"],
        updated_at=row["updated_at"],
    )

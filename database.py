"""SQLite storage for saved analyses."""
import sqlite3
from contextlib import closing
from pathlib import Path

DB = Path(__file__).parent / "investiscope.db"
SCHEMA = """
CREATE TABLE IF NOT EXISTS analyses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS results (
    analysis_id INTEGER NOT NULL REFERENCES analyses(id),
    asset TEXT NOT NULL,
    total_return REAL,
    volatility REAL,
    max_drawdown REAL,
    sharpe REAL
);
"""


def connect():
    conn = sqlite3.connect(DB)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    return conn


def save(start, end, rows):
    with closing(connect()) as conn, conn:
        new_id = conn.execute(
            "INSERT INTO analyses (start_date, end_date) VALUES (?, ?)",
            (start, end)).lastrowid
        conn.executemany(
            "INSERT INTO results VALUES (?, ?, ?, ?, ?, ?)",
            [(new_id, r["Asset"], r["Total return"], r["Annualised volatility"],
              r["Maximum drawdown"], r["Sharpe ratio"]) for r in rows])
    return new_id


def history(limit=10):
    with closing(connect()) as conn:
        found = conn.execute("""
            SELECT a.id, a.created_at, a.start_date, a.end_date,
                   r.total_return, r.volatility, r.max_drawdown, r.sharpe
            FROM analyses a
            JOIN results r ON r.analysis_id = a.id
            WHERE r.asset = 'PORTFOLIO'
            ORDER BY a.id DESC
            LIMIT ?""", (limit,)).fetchall()
    return [dict(row) for row in found]

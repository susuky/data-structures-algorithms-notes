"""A deliberately broken transaction boundary. Repair transfer()."""
import sqlite3
from contextlib import closing


def initialize(path, balance=100):
    with closing(sqlite3.connect(path)) as db:
        db.executescript("""
        CREATE TABLE accounts (id TEXT PRIMARY KEY, balance INTEGER NOT NULL);
        CREATE TABLE requests (id TEXT PRIMARY KEY, amount INTEGER NOT NULL, source_result INTEGER, target_result INTEGER);
        CREATE TABLE outbox (id TEXT PRIMARY KEY, amount INTEGER NOT NULL);
        """)
        db.executemany("INSERT INTO accounts VALUES (?, ?)", [("A", balance), ("B", 0)])
        db.commit()


def transfer(path, request_id, amount, fail_after_debit=False):
    with closing(sqlite3.connect(path, timeout=5, isolation_level=None)) as db:
        previous = db.execute("SELECT source_result,target_result FROM requests WHERE id=?", (request_id,)).fetchone()
        if previous:
            return previous
        balance = db.execute("SELECT balance FROM accounts WHERE id='A'").fetchone()[0]
        if amount <= 0 or balance < amount:
            raise ValueError("invalid transfer")
        db.execute("UPDATE accounts SET balance=? WHERE id='A'", (balance - amount,))
        if fail_after_debit:
            raise RuntimeError("injected failure")
        db.execute("UPDATE accounts SET balance=balance+? WHERE id='B'", (amount,))
        result = tuple(db.execute("SELECT balance FROM accounts ORDER BY id").fetchall())
        source, target = result[0][0], result[1][0]
        db.execute("INSERT INTO requests VALUES (?,?,?,?)", (request_id, amount, source, target))
        db.execute("INSERT INTO outbox VALUES (?,?)", (request_id, amount))
        return source, target

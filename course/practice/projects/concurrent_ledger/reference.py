"""Atomic account mutation, request result and durable event."""
import sqlite3
from starter import initialize


def transfer(path, request_id, amount, fail_after_debit=False):
    if not isinstance(amount, int) or isinstance(amount, bool) or amount <= 0:
        raise ValueError("amount must be a positive integer")
    db = sqlite3.connect(path, timeout=5, isolation_level=None)
    try:
        db.execute("BEGIN IMMEDIATE")
        previous = db.execute("SELECT amount,source_result,target_result FROM requests WHERE id=?", (request_id,)).fetchone()
        if previous:
            if previous[0] != amount:
                raise ValueError("request ID reused with another amount")
            db.commit()
            return previous[1], previous[2]
        changed = db.execute("UPDATE accounts SET balance=balance-? WHERE id='A' AND balance>=?", (amount, amount)).rowcount
        if changed != 1:
            raise ValueError("insufficient balance")
        if fail_after_debit:
            raise RuntimeError("injected failure")
        db.execute("UPDATE accounts SET balance=balance+? WHERE id='B'", (amount,))
        source, target = [row[0] for row in db.execute("SELECT balance FROM accounts ORDER BY id")]
        db.execute("INSERT INTO requests VALUES (?,?,?,?)", (request_id, amount, source, target))
        db.execute("INSERT INTO outbox VALUES (?,?)", (request_id, amount))
        db.commit()
        return source, target
    except BaseException:
        db.rollback()
        raise
    finally:
        db.close()

"""Validation of incoming payment posts."""
from datetime import datetime

from .models import Payment

KINDS = ("sale", "refund")


def normalize_key(key) -> str:
    """Trim an idempotency key. Keys are case-sensitive (docs/settlement.md)."""
    if not isinstance(key, str):
        raise TypeError("idempotency_key must be a string")
    key = key.strip()
    if not key:
        raise ValueError("idempotency_key is empty")
    return key


def parse_time(text) -> datetime:
    if not isinstance(text, str):
        raise TypeError("received_at must be a string")
    value = datetime.fromisoformat(text)
    if value.tzinfo is None:
        raise ValueError("received_at needs a UTC offset")
    return value


def parse_payment(raw: dict) -> Payment:
    """Build a Payment from a decoded post body, or raise ValueError/TypeError."""
    missing = [f for f in ("tenant", "idempotency_key", "txn_ref", "amount_cents", "kind", "received_at")
               if f not in raw]
    if missing:
        raise ValueError(f"missing fields: {', '.join(missing)}")
    amount = raw["amount_cents"]
    if isinstance(amount, bool) or not isinstance(amount, int) or amount <= 0:
        raise ValueError("amount_cents must be a positive integer")
    if raw["kind"] not in KINDS:
        raise ValueError(f"kind must be one of {KINDS}")
    if not raw["tenant"] or not raw["txn_ref"]:
        raise ValueError("tenant and txn_ref must be non-empty")
    return Payment(
        tenant=str(raw["tenant"]),
        idempotency_key=normalize_key(raw["idempotency_key"]),
        txn_ref=str(raw["txn_ref"]),
        amount_cents=amount,
        kind=raw["kind"],
        received_at=parse_time(raw["received_at"]),
    )

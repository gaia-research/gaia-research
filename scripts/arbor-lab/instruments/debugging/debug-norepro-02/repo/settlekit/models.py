"""Payment record."""
from dataclasses import dataclass
from datetime import datetime


@dataclass(frozen=True)
class Payment:
    tenant: str
    idempotency_key: str
    txn_ref: str
    amount_cents: int
    kind: str  # "sale" or "refund"
    received_at: datetime  # timezone-aware

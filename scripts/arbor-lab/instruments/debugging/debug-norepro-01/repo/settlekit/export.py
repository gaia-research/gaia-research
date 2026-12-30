"""Nightly settlement export."""
from datetime import date, datetime, timedelta, timezone


def settlement_day(received_at: datetime, utc_offset_minutes: int) -> date:
    """Settlement day of a timestamp for a tenant's fixed UTC offset."""
    if received_at.tzinfo is None:
        raise ValueError("received_at must be timezone-aware")
    local = received_at.astimezone(timezone.utc) + timedelta(minutes=utc_offset_minutes)
    return local.date()


def iter_tenant_payments(store, tenant: str, page_size: int):
    after = 0
    while True:
        page = store.rows_after(tenant, after, page_size)
        for _seq, payment in page:
            yield payment
        if len(page) < page_size:
            return
        after = page[-1][0]


def export_day(store, tenant: str, day: date, utc_offset_minutes: int, page_size: int = 100) -> list:
    """Rows for one tenant and settlement day, in stored order."""
    rows = []
    for payment in iter_tenant_payments(store, tenant, page_size):
        if settlement_day(payment.received_at, utc_offset_minutes) != day:
            continue
        rows.append({
            "txn_ref": payment.txn_ref,
            "idempotency_key": payment.idempotency_key,
            "kind": payment.kind,
            "amount_cents": payment.amount_cents,
            "received_at": payment.received_at.isoformat(),
        })
    return rows


def day_totals(rows: list) -> dict:
    sales = sum(r["amount_cents"] for r in rows if r["kind"] == "sale")
    refunds = sum(r["amount_cents"] for r in rows if r["kind"] == "refund")
    return {"sales_cents": sales, "refunds_cents": refunds, "net_cents": sales - refunds, "rows": len(rows)}

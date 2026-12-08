import json


def post_body(key="k1", tenant="demo-cafe", txn_ref="T-1", amount=1000, kind="sale",
              received_at="2026-11-28T03:00:00Z"):
    return json.dumps({"tenant": tenant, "idempotency_key": key, "txn_ref": txn_ref,
                       "amount_cents": amount, "kind": kind, "received_at": received_at})

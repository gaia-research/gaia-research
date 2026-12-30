"""Client used by point-of-sale integrations to post payments."""
import json
import time
import uuid


class PaymentClient:
    def __init__(self, send, attempts: int = 3, backoff_seconds: float = 0.2, sleep=time.sleep):
        """`send(body) -> (status, response)` performs one HTTP post and may raise TimeoutError."""
        if attempts < 1:
            raise ValueError("attempts must be at least 1")
        self._send = send
        self._attempts = attempts
        self._backoff = backoff_seconds
        self._sleep = sleep

    def submit(self, tenant, txn_ref, amount_cents, kind, received_at, idempotency_key=None) -> dict:
        """Post one payment, retrying timeouts with the same idempotency key.

        Returns the server response plus "http_status" and the "key" that was used.
        """
        key = idempotency_key if idempotency_key is not None else uuid.uuid4().hex
        body = json.dumps({
            "tenant": tenant,
            "idempotency_key": key,
            "txn_ref": txn_ref,
            "amount_cents": amount_cents,
            "kind": kind,
            "received_at": received_at,
        })
        for attempt in range(self._attempts):
            try:
                status, response = self._send(body)
            except TimeoutError:
                if attempt + 1 == self._attempts:
                    raise
                self._sleep(self._backoff * (2 ** attempt))
                continue
            return {"http_status": status, "key": key, **response}
        raise AssertionError("unreachable")

"""In-process payment store with per-tenant idempotency keys."""
import threading
from bisect import bisect_right


class PaymentStore:
    def __init__(self):
        self._lock = threading.Lock()
        self._seen = {}  # (tenant, idempotency_key) -> seq
        self._seqs = []  # ascending sequence numbers, parallel to _rows
        self._rows = []
        self._next_seq = 1

    def record(self, payment) -> bool:
        """Store a payment. Returns False if its key was already seen for the tenant."""
        ident = (payment.tenant, payment.idempotency_key)
        with self._lock:
            if ident in self._seen:
                return False
            seq = self._next_seq
            self._next_seq += 1
            self._seen[ident] = seq
            self._seqs.append(seq)
            self._rows.append(payment)
        return True

    def rows_after(self, tenant: str, after_seq: int, limit: int) -> list:
        """Up to `limit` (seq, payment) pairs for the tenant with seq > after_seq, in seq order."""
        if limit < 1:
            raise ValueError("limit must be at least 1")
        with self._lock:
            start = bisect_right(self._seqs, after_seq)
            page = []
            for index in range(start, len(self._seqs)):
                payment = self._rows[index]
                if payment.tenant == tenant:
                    page.append((self._seqs[index], payment))
                    if len(page) == limit:
                        break
            return page

    def __len__(self) -> int:
        with self._lock:
            return len(self._rows)

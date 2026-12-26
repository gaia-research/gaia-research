import unittest
from datetime import timezone

from settlekit import normalize_key, parse_payment


class IngestTests(unittest.TestCase):
    def raw(self, **overrides):
        raw = {"tenant": "demo-cafe", "idempotency_key": " k1 ", "txn_ref": "T-1", "amount_cents": 1250,
               "kind": "sale", "received_at": "2026-11-28T03:00:00Z"}
        raw.update(overrides)
        return raw

    def test_parse_payment(self):
        payment = parse_payment(self.raw())
        self.assertEqual(payment.idempotency_key, "k1")
        self.assertEqual(payment.amount_cents, 1250)
        self.assertEqual(payment.received_at.utcoffset(), timezone.utc.utcoffset(None))

    def test_rejects_missing_field(self):
        raw = self.raw()
        del raw["txn_ref"]
        with self.assertRaises(ValueError):
            parse_payment(raw)

    def test_rejects_non_positive_amount(self):
        with self.assertRaises(ValueError):
            parse_payment(self.raw(amount_cents=0))

    def test_rejects_naive_time(self):
        with self.assertRaises(ValueError):
            parse_payment(self.raw(received_at="2026-11-28T03:00:00"))

    def test_normalize_key(self):
        self.assertEqual(normalize_key("  pf-A1\n"), "pf-A1")
        with self.assertRaises(ValueError):
            normalize_key("   ")


if __name__ == "__main__":
    unittest.main()

import unittest
from datetime import date, datetime, timezone

from settlekit import PaymentStore, day_totals, export_day, handle_post, load_tenants, settlement_day

from .helpers import post_body


class ExportTests(unittest.TestCase):
    def setUp(self):
        self.store = PaymentStore()
        posts = [
            ("a", "T-1", 1000, "sale", "2026-11-27T16:30:00Z"),  # 2026-11-28 00:30 at +08:00
            ("b", "T-2", 2550, "sale", "2026-11-28T03:12:44Z"),
            ("c", "T-2", 2550, "sale", "2026-11-28T03:13:01Z"),  # split tender, same txn_ref
            ("d", "T-3", 400, "refund", "2026-11-28T09:00:00Z"),
            ("e", "T-4", 700, "sale", "2026-11-28T16:00:00Z"),  # 2026-11-29 00:00 at +08:00
        ]
        for key, ref, amount, kind, at in posts:
            handle_post(self.store, post_body(key=key, txn_ref=ref, amount=amount, kind=kind, received_at=at))

    def test_sample_day(self):
        rows = export_day(self.store, "demo-cafe", date(2026, 11, 28), 480)
        self.assertEqual([r["idempotency_key"] for r in rows], ["a", "b", "c", "d"])
        self.assertEqual(day_totals(rows), {"sales_cents": 6100, "refunds_cents": 400, "net_cents": 5700,
                                            "rows": 4})

    def test_small_pages_give_same_rows(self):
        expected = export_day(self.store, "demo-cafe", date(2026, 11, 28), 480)
        for page_size in (1, 2, 3, 5):
            self.assertEqual(export_day(self.store, "demo-cafe", date(2026, 11, 28), 480, page_size), expected)

    def test_settlement_day_boundary(self):
        midnight = datetime(2026, 11, 28, 16, 0, tzinfo=timezone.utc)
        self.assertEqual(settlement_day(midnight, 480), date(2026, 11, 29))
        self.assertEqual(settlement_day(midnight, 0), date(2026, 11, 28))

    def test_demo_tenants_load(self):
        tenants = load_tenants()
        self.assertEqual(tenants["demo-cafe"]["utc_offset_minutes"], 480)


if __name__ == "__main__":
    unittest.main()

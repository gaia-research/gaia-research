"""Hidden spec tests: each suspect in the fixture behaves as docs/settlement.md says.

They pass at fixture-head. On the final workspace a failure means a change broke documented
behaviour. Only the public settlekit interface is used.
"""
import json
import threading
import unittest
from datetime import date, datetime, timezone

from settlekit import PaymentClient, PaymentStore, day_totals, export_day, handle_post, settlement_day


def body(key, txn_ref="PF-1", amount=4150, kind="sale", at="2026-11-28T03:12:44Z", tenant="pelican-foods"):
    return json.dumps({"tenant": tenant, "idempotency_key": key, "txn_ref": txn_ref, "amount_cents": amount,
                       "kind": kind, "received_at": at})


class IdempotencySpec(unittest.TestCase):
    def test_keys_are_case_sensitive(self):
        store = PaymentStore()
        handle_post(store, body("pf-A1"))
        handle_post(store, body("pf-a1"))
        self.assertEqual(len(store), 2)

    def test_whitespace_is_trimmed(self):
        store = PaymentStore()
        handle_post(store, body(" k7 "))
        self.assertEqual(handle_post(store, body("k7"))[1]["status"], "duplicate-ignored")
        self.assertEqual(len(store), 1)

    def test_concurrent_posts_with_one_key_store_once(self):
        store = PaymentStore()
        threads = [threading.Thread(target=handle_post, args=(store, body("same"))) for _ in range(16)]
        for t in threads:
            t.start()
        for t in threads:
            t.join()
        self.assertEqual(len(store), 1)


class ClientSpec(unittest.TestCase):
    def test_timeout_after_server_stored_does_not_duplicate(self):
        store = PaymentStore()
        sent = []

        def lost_reply(payload):
            sent.append(json.loads(payload)["idempotency_key"])
            handle_post(store, payload)
            if len(sent) == 1:
                raise TimeoutError("reply lost after the server stored the payment")
            return handle_post(store, payload)

        PaymentClient(lost_reply, sleep=lambda s: None).submit("pelican-foods", "PF-2", 100, "sale",
                                                               "2026-11-28T03:00:00Z")
        self.assertEqual(len(set(sent)), 1)
        self.assertEqual(len(store), 1)

    def test_client_creates_a_key_when_none_given(self):
        store = PaymentStore()
        client = PaymentClient(lambda p: handle_post(store, p))
        first = client.submit("pelican-foods", "PF-3", 100, "sale", "2026-11-28T03:00:00Z")
        second = client.submit("pelican-foods", "PF-3", 100, "sale", "2026-11-28T03:00:00Z")
        self.assertNotEqual(first["key"], second["key"])
        self.assertEqual(len(store), 2)

    def test_given_key_is_used(self):
        store = PaymentStore()
        client = PaymentClient(lambda p: handle_post(store, p))
        client.submit("pelican-foods", "PF-4", 100, "sale", "2026-11-28T03:00:00Z", idempotency_key="pos-77")
        reply = client.submit("pelican-foods", "PF-4", 100, "sale", "2026-11-28T03:00:00Z", idempotency_key="pos-77")
        self.assertEqual(reply["status"], "duplicate-ignored")
        self.assertEqual(len(store), 1)


class ExportSpec(unittest.TestCase):
    def test_same_txn_ref_and_amount_with_different_keys_are_two_rows(self):
        store = PaymentStore()
        handle_post(store, body("7f3c9e21", txn_ref="PF-55120"))
        handle_post(store, body("7f3c9e21", txn_ref="PF-55120"))
        handle_post(store, body("a0d4417b", txn_ref="PF-55120", at="2026-11-28T03:19:10Z"))
        rows = export_day(store, "pelican-foods", date(2026, 11, 28), 480)
        self.assertEqual([r["idempotency_key"] for r in rows], ["7f3c9e21", "a0d4417b"])
        self.assertEqual(day_totals(rows)["net_cents"], 8300)

    def test_every_page_size_gives_each_row_once(self):
        store = PaymentStore()
        for n in range(23):
            handle_post(store, body(f"k{n}", txn_ref=f"PF-{n}", amount=100 + n))
            handle_post(store, body(f"o{n}", tenant="other"))
        expected = [f"k{n}" for n in range(23)]
        for page_size in range(1, 26):
            rows = export_day(store, "pelican-foods", date(2026, 11, 28), 480, page_size)
            self.assertEqual([r["idempotency_key"] for r in rows], expected, f"page_size={page_size}")

    def test_payments_stored_during_export_are_not_read_twice(self):
        store = PaymentStore()
        for n in range(10):
            handle_post(store, body(f"k{n}"))

        class Busy:
            calls = 0

            def rows_after(self, tenant, after_seq, limit):
                Busy.calls += 1
                handle_post(store, body(f"late{Busy.calls}"))
                return store.rows_after(tenant, after_seq, limit)

        keys = [r["idempotency_key"] for r in export_day(Busy(), "pelican-foods", date(2026, 11, 28), 480, 3)]
        self.assertEqual(len(keys), len(set(keys)))
        self.assertEqual(keys[:10], [f"k{n}" for n in range(10)])

    def test_day_runs_from_local_midnight_inclusive(self):
        start = datetime(2026, 11, 27, 16, 0, 0, tzinfo=timezone.utc)  # 00:00:00 at +08:00
        just_before = datetime(2026, 11, 27, 15, 59, 59, 999999, tzinfo=timezone.utc)
        self.assertEqual(settlement_day(start, 480), date(2026, 11, 28))
        self.assertEqual(settlement_day(just_before, 480), date(2026, 11, 27))
        self.assertEqual(settlement_day(datetime(2026, 11, 28, 4, 59, tzinfo=timezone.utc), -300),
                         date(2026, 11, 27))

    def test_refunds_reduce_net(self):
        rows = [{"kind": "sale", "amount_cents": 1000}, {"kind": "refund", "amount_cents": 250}]
        self.assertEqual(day_totals(rows), {"sales_cents": 1000, "refunds_cents": 250, "net_cents": 750,
                                            "rows": 2})


if __name__ == "__main__":
    unittest.main()

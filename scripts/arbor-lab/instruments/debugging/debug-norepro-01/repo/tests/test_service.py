import unittest

from settlekit import PaymentClient, PaymentStore, handle_post

from .helpers import post_body


class ServiceTests(unittest.TestCase):
    def test_store_then_duplicate(self):
        store = PaymentStore()
        self.assertEqual(handle_post(store, post_body())[0], 201)
        self.assertEqual(handle_post(store, post_body()), (200, {"status": "duplicate-ignored"}))
        self.assertEqual(len(store), 1)

    def test_bad_body(self):
        status, response = handle_post(PaymentStore(), "[1, 2]")
        self.assertEqual(status, 400)

    def test_keys_are_per_tenant(self):
        store = PaymentStore()
        handle_post(store, post_body(key="same", tenant="demo-cafe"))
        handle_post(store, post_body(key="same", tenant="demo-books"))
        self.assertEqual(len(store), 2)


class ClientTests(unittest.TestCase):
    def test_retry_after_timeout(self):
        store = PaymentStore()
        calls = []

        def flaky_send(body):
            calls.append(body)
            if len(calls) == 1:
                raise TimeoutError("read timed out")
            return handle_post(store, body)

        client = PaymentClient(flaky_send, sleep=lambda seconds: None)
        reply = client.submit("demo-cafe", "T-9", 500, "sale", "2026-11-28T03:00:00Z")
        self.assertEqual(reply["http_status"], 201)
        self.assertEqual(reply["status"], "stored")
        self.assertEqual(len(calls), 2)
        self.assertEqual(len(store), 1)

    def test_gives_up_after_attempts(self):
        def always_timeout(body):
            raise TimeoutError("down")

        client = PaymentClient(always_timeout, attempts=2, sleep=lambda seconds: None)
        with self.assertRaises(TimeoutError):
            client.submit("demo-cafe", "T-9", 500, "sale", "2026-11-28T03:00:00Z", idempotency_key="k")


if __name__ == "__main__":
    unittest.main()

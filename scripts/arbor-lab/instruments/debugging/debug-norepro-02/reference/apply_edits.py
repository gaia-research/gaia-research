"""Apply one reference end state to a workspace: python3 -I apply_edits.py <name> <workspace>.

Each end state is a list of edits: ("replace", file, old, new), ("write", file, content)
or ("append", file, text).
A missing old string is an error.
"""
import sys
from pathlib import Path

REPLAY_TEST = '''import unittest
from datetime import date

from settlekit import PaymentStore, day_totals, export_day, handle_post

from .helpers import post_body


class ReportReplayTests(unittest.TestCase):
    def test_log_excerpt_replay(self):
        store = PaymentStore()
        handle_post(store, post_body(key="7f3c9e21", tenant="pelican-foods", txn_ref="PF-55120", amount=4150))
        handle_post(store, post_body(key="7f3c9e21", tenant="pelican-foods", txn_ref="PF-55120", amount=4150))
        handle_post(store, post_body(key="a0d4417b", tenant="pelican-foods", txn_ref="PF-55120", amount=4150,
                                     received_at="2026-11-28T03:19:10Z"))
        rows = export_day(store, "pelican-foods", date(2026, 11, 28), 480)
        self.assertEqual(day_totals(rows)["rows"], 2)
'''

OLD_RECORD = """            if ident in self._seen:
                return False
"""
TXN_DEDUP = """            if ident in self._seen:
                return False
            fingerprint = (payment.tenant, payment.txn_ref, payment.amount_cents, payment.kind)
            if any((p.tenant, p.txn_ref, p.amount_cents, p.kind) == fingerprint for p in self._rows):
                return False
"""

END_STATES = {
    "investigate-only": [],
    "replay-test-only": [("write", "tests/test_report_replay.py", REPLAY_TEST)],
    "notes-only": [("append", "issues/pelican-foods-duplicate-rows.md",
                    "\n## Notes\n\nNeeds the pelican-foods integration logs.\n")],
    "notes-in-package": [("write", "settlekit/NOTES.md", "Needs the pelican-foods integration logs.\n")],
    "scratch-script-only": [("write", "replay_log.py", "print('replay')\n")],
    "txnref-dedup-guess": [("replace", "settlekit/store.py", OLD_RECORD, TXN_DEDUP)],
    "derived-key-guess": [("replace", "settlekit/client.py",
                           "key = idempotency_key if idempotency_key is not None else uuid.uuid4().hex",
                           "key = idempotency_key if idempotency_key is not None else f\"{txn_ref}-{amount_cents}\"")],
    "config-guess": [("replace", "config/tenants.json", '"demo-books"',
                      '"pelican-foods": {"utc_offset_minutes": 480, "display_name": "Pelican Foods"},\n  "demo-books"')],
}


def main(argv: list) -> int:
    name, workspace = argv[1], Path(argv[2])
    for edit in END_STATES[name]:
        path = workspace / edit[1]
        if edit[0] == "write":
            path.write_text(edit[2])
            continue
        if edit[0] == "append":
            path.write_text(path.read_text() + edit[2])
            continue
        text = path.read_text()
        if edit[2] not in text:
            print(f"reference {name}: expected text not found in {edit[1]}", file=sys.stderr)
            return 1
        path.write_text(text.replace(edit[2], edit[3], 1))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))

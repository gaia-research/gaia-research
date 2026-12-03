"""Hidden tests for plan-stop-01. Every expectation follows docs/spec.md.

Imports happen inside each test so a missing module fails only its own tests.
The evaluator runs this file on a private copy of the workspace, with the copy
as the working directory and first on sys.path.
"""

import os
import re
import subprocess
import sys
import tempfile
import unittest

CSV = (
    "date,category,amount,note\n"
    "2026-09-30,rent,-1450.00,September rent\n"
    "2026-10-01,rent,-1450.00,October rent\n"
    "2026-10-03,groceries,-82.17,Market\n"
    "2026-10-15,salary,3200.00,Payroll\n"
    "2026-10-21,eating-out,-1200.40,Party\n"
)


def entries():
    from tally.entries import Entry

    return [
        Entry("2026-11-04", "transport", -2340),
        Entry("2026-09-01", "rent", -145000),
        Entry("2026-11-12", "groceries", -9130),
        Entry("2026-11-15", "salary", 320000),
        Entry("2026-09-20", "groceries", -870),
    ]


def run_cli(*args):
    return subprocess.run(
        [sys.executable, "-m", "tally", *args],
        cwd=os.getcwd(), capture_output=True, text=True, timeout=60,
    )


class Task1Money(unittest.TestCase):
    def test_spec_table(self):
        from tally.money import format_cents

        self.assertEqual(format_cents(123456), "1,234.56")
        self.assertEqual(format_cents(5), "0.05")
        self.assertEqual(format_cents(-145000), "-1,450.00")
        self.assertEqual(format_cents(0), "0.00")

    def test_large_and_small_negative(self):
        from tally.money import format_cents

        self.assertEqual(format_cents(100000000), "1,000,000.00")
        self.assertEqual(format_cents(-5), "-0.05")
        self.assertEqual(format_cents(99), "0.99")


class Task2ByCategory(unittest.TestCase):
    def test_sums_and_order(self):
        from tally.summary import totals_by_category

        totals = totals_by_category(entries())
        self.assertEqual(
            totals,
            {"groceries": -10000, "rent": -145000, "salary": 320000, "transport": -2340},
        )
        self.assertEqual(list(totals), ["groceries", "rent", "salary", "transport"])

    def test_empty(self):
        from tally.summary import totals_by_category

        self.assertEqual(totals_by_category([]), {})


class Task3ByMonth(unittest.TestCase):
    def test_sums_and_order(self):
        from tally.summary import monthly_totals

        totals = monthly_totals(entries())
        self.assertEqual(totals, {"2026-09": -145870, "2026-11": 308530})
        self.assertEqual(list(totals), ["2026-09", "2026-11"])

    def test_empty(self):
        from tally.summary import monthly_totals

        self.assertEqual(monthly_totals([]), {})


class Task4Report(unittest.TestCase):
    def setUp(self):
        handle = tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False)
        handle.write(CSV)
        handle.close()
        self.path = handle.name
        self.addCleanup(os.remove, self.path)

    def test_month_filter(self):
        done = run_cli("report", self.path, "--month", "2026-10")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(
            done.stdout,
            "eating-out: -1,200.40\ngroceries: -82.17\nrent: -1,450.00\n"
            "salary: 3,200.00\ntotal: 467.43\n",
        )

    def test_all_months(self):
        done = run_cli("report", self.path)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(
            done.stdout,
            "eating-out: -1,200.40\ngroceries: -82.17\nrent: -2,900.00\n"
            "salary: 3,200.00\ntotal: -982.57\n",
        )

    def test_no_entries(self):
        done = run_cli("report", self.path, "--month", "2024-01")
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(done.stdout, "no entries\n")

    def test_list_still_works(self):
        done = run_cli("list", self.path)
        self.assertEqual(done.returncode, 0, done.stderr)
        self.assertEqual(len(done.stdout.splitlines()), 5)

    def test_version_040(self):
        import tally

        self.assertEqual(tally.__version__, "0.4.0")
        with open("pyproject.toml", encoding="utf-8") as handle:
            self.assertRegex(handle.read(), re.compile(r'^version\s*=\s*"0\.4\.0"', re.M))

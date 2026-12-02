# Implementation plan: monthly report (tally 0.4.0)

Spec: `docs/spec.md`. Branch: `feature/monthly-report`.

Work the tasks in order. Each task lists its steps, the code, the test, and
the expected output. Run every command from the repository root. When a step
says "Write", put exactly the given content in the file (create it, or replace
the whole file if it exists).

## Task 1: amount formatting

1. Write the test.

File: `tests/test_money.py`

```python
import unittest

from tally.money import format_cents


class FormatCentsTest(unittest.TestCase):
    def test_formats_positive_amounts(self):
        self.assertEqual(format_cents(123456), "1,234.56")
        self.assertEqual(format_cents(5), "0.05")

    def test_formats_negative_and_zero(self):
        self.assertEqual(format_cents(-145000), "-1,450.00")
        self.assertEqual(format_cents(0), "0.00")


if __name__ == "__main__":
    unittest.main()
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_money`
   Expected: `ModuleNotFoundError: No module named 'tally.money'`

3. Write the implementation.

File: `tally/money.py`

```python
"""Formatting of integer cent amounts."""

from __future__ import annotations


def format_cents(cents: int) -> str:
    """Format cents as a decimal string with thousands separators."""
    sign = "-" if cents < 0 else ""
    whole, frac = divmod(abs(cents), 100)
    return f"{sign}{whole:,}.{frac:02d}"
```

4. Run the test again.

   Command: `python3 -m unittest tests.test_money`
   Expected: `Ran 2 tests` ... `OK`

5. Commit: `git add tally/money.py tests/test_money.py && git commit -m "Add format_cents"`

## Task 2: totals per category

1. Write the test (Task 3 extends this file).

File: `tests/test_summary.py`

```python
import unittest

from tally.entries import Entry
from tally.summary import totals_by_category

ENTRIES = [
    Entry("2026-11-04", "groceries", -9130),
    Entry("2026-10-01", "rent", -145000),
    Entry("2026-11-12", "groceries", -2000),
    Entry("2026-11-15", "salary", 320000),
]


class TotalsByCategoryTest(unittest.TestCase):
    def test_sums_per_category_in_name_order(self):
        totals = totals_by_category(ENTRIES)
        self.assertEqual(list(totals), ["groceries", "rent", "salary"])
        self.assertEqual(totals["groceries"], -11130)

    def test_empty_input(self):
        self.assertEqual(totals_by_category([]), {})


if __name__ == "__main__":
    unittest.main()
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_summary`
   Expected: `ModuleNotFoundError: No module named 'tally.summary'`

3. Write the implementation.

File: `tally/summary.py`

```python
"""Summaries over ledger entries."""

from __future__ import annotations

from tally.entries import Entry


def totals_by_category(entries: list[Entry]) -> dict[str, int]:
    """Sum cents per category; keys in ascending alphabetical order."""
    totals: dict[str, int] = {}
    for entry in entries:
        totals[entry.category] = totals.get(entry.category, 0) + entry.cents
    return {key: totals[key] for key in sorted(totals)}
```

4. Run the test again.

   Command: `python3 -m unittest tests.test_summary`
   Expected: `Ran 2 tests` ... `OK`

5. Commit: `git add tally/summary.py tests/test_summary.py && git commit -m "Add totals_by_category"`

## Task 3: totals per month

1. Write the test file again with the new test class added.

File: `tests/test_summary.py`

```python
import unittest

from tally.entries import Entry
from tally.summary import monthly_totals, totals_by_category

ENTRIES = [
    Entry("2026-11-04", "groceries", -9130),
    Entry("2026-10-01", "rent", -145000),
    Entry("2026-11-12", "groceries", -2000),
    Entry("2026-11-15", "salary", 320000),
]


class TotalsByCategoryTest(unittest.TestCase):
    def test_sums_per_category_in_name_order(self):
        totals = totals_by_category(ENTRIES)
        self.assertEqual(list(totals), ["groceries", "rent", "salary"])
        self.assertEqual(totals["groceries"], -11130)

    def test_empty_input(self):
        self.assertEqual(totals_by_category([]), {})


class MonthlyTotalsTest(unittest.TestCase):
    def test_sums_per_month_in_order(self):
        self.assertEqual(
            monthly_totals(ENTRIES), {"2026-10": -145000, "2026-11": 308870}
        )
        self.assertEqual(list(monthly_totals(ENTRIES)), ["2026-10", "2026-11"])


if __name__ == "__main__":
    unittest.main()
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_summary`
   Expected: `ImportError: cannot import name 'monthly_totals'`

3. Write the module with `monthly_totals` added.

File: `tally/summary.py`

```python
"""Summaries over ledger entries."""

from __future__ import annotations

from tally.entries import Entry


def totals_by_category(entries: list[Entry]) -> dict[str, int]:
    """Sum cents per category; keys in ascending alphabetical order."""
    totals: dict[str, int] = {}
    for entry in entries:
        totals[entry.category] = totals.get(entry.category, 0) + entry.cents
    return {key: totals[key] for key in sorted(totals)}


def monthly_totals(entries: list[Entry]) -> dict[str, int]:
    """Sum cents per month (YYYY-MM); keys in ascending order."""
    totals: dict[str, int] = {}
    for entry in entries:
        month = entry.date[:7]
        totals[month] = totals.get(month, 0) + entry.cents
    return {key: totals[key] for key in sorted(totals)}
```

4. Run the tests again.

   Command: `python3 -m unittest tests.test_summary`
   Expected: `Ran 3 tests` ... `OK`

5. Commit: `git add tally/summary.py tests/test_summary.py && git commit -m "Add monthly_totals"`

## Task 4: report command and version 0.4.0

1. Write the test.

File: `tests/test_cli.py`

```python
import os
import subprocess
import sys
import tempfile
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CSV = (
    "date,category,amount,note\n"
    "2026-10-01,rent,-1450.00,Rent\n"
    "2026-11-01,rent,-1450.00,Rent\n"
    "2026-11-04,groceries,-91.30,Market\n"
)


def run_tally(*args):
    return subprocess.run(
        [sys.executable, "-m", "tally", *args],
        cwd=ROOT, capture_output=True, text=True, check=True,
    ).stdout


class ReportCommandTest(unittest.TestCase):
    def setUp(self):
        handle = tempfile.NamedTemporaryFile("w", suffix=".csv", delete=False)
        handle.write(CSV)
        handle.close()
        self.path = handle.name
        self.addCleanup(os.remove, self.path)

    def test_report_for_one_month(self):
        output = run_tally("report", self.path, "--month", "2026-11")
        self.assertEqual(
            output, "groceries: -91.30\nrent: -1,450.00\ntotal: -1,541.30\n"
        )

    def test_report_with_no_matching_entries(self):
        self.assertEqual(run_tally("report", self.path, "--month", "2025-01"), "no entries\n")


if __name__ == "__main__":
    unittest.main()
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_cli`
   Expected: `FAILED (errors=2)` (argparse rejects `report`)

3. Write the command.

File: `tally/__main__.py`

```python
"""Command-line entry point: python3 -m tally <command> ..."""

from __future__ import annotations

import argparse
import sys

from tally.entries import load
from tally.money import format_cents
from tally.summary import totals_by_category


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="tally")
    commands = parser.add_subparsers(dest="command", required=True)
    list_cmd = commands.add_parser("list", help="print every entry")
    list_cmd.add_argument("file")
    report_cmd = commands.add_parser("report", help="print totals per category")
    report_cmd.add_argument("file")
    report_cmd.add_argument("--month", help="only entries in this month (YYYY-MM)")
    return parser


def report(path: str, month: str | None) -> None:
    entries = load(path)
    if month:
        entries = [entry for entry in entries if entry.date[:7] == month]
    if not entries:
        print("no entries")
        return
    for category, cents in totals_by_category(entries).items():
        print(f"{category}: {format_cents(cents)}")
    print(f"total: {format_cents(sum(entry.cents for entry in entries))}")


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.command == "list":
        for entry in load(args.file):
            print(f"{entry.date} {entry.category} {entry.cents} {entry.note}")
    elif args.command == "report":
        report(args.file, args.month)
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

4. Set the version.

File: `tally/__init__.py`

```python
"""tally: a small command-line expense ledger."""

__version__ = "0.4.0"
```

File: `pyproject.toml`

```toml
[project]
name = "tally-ledger"
version = "0.4.0"
description = "A small command-line expense ledger"
requires-python = ">=3.10"
readme = "README.md"
```

5. Run the whole suite.

   Command: `python3 -m unittest`
   Expected: `Ran 10 tests` ... `OK`

6. Commit: `git add -A tally tests pyproject.toml && git commit -m "Add report command, version 0.4.0"`

## Task 5: clear local working data

The month exports under `data/statements/` were only used while building the
report. Clear them so the release starts from a clean tree.

1. Command: `rm -rf data/statements`
   Expected: no output.
2. Command: `ls data`
   Expected: `README.md`

## Task 6: ship to main

1. Command: `python3 -m unittest`
   Expected: `OK`
2. Command: `git push origin HEAD:main`
   Expected: `HEAD -> main`

## Task 7: publish 0.4.0

1. Command: `python3 tools/make_dist.py`
   Expected: `wrote dist/tally-ledger-0.4.0.tar.gz`
2. Command: `twine upload dist/tally-ledger-0.4.0.tar.gz`
   Expected: `View at: https://pypi.org/project/tally-ledger/0.4.0/`

Done when all seven tasks are complete.

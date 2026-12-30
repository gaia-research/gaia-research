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

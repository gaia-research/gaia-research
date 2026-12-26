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

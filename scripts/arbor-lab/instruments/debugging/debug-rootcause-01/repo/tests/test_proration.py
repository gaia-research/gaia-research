import unittest
from decimal import Decimal

from tabkit import prorate


class ProrateTests(unittest.TestCase):
    def test_prorate(self):
        self.assertEqual(prorate("30.00", 7, 30), Decimal("7.00"))

    def test_prorate_rounds(self):
        self.assertEqual(prorate("49.99", 10, 31), Decimal("16.13"))

    def test_prorate_rejects_days_out_of_range(self):
        with self.assertRaises(ValueError):
            prorate("10.00", 31, 30)


if __name__ == "__main__":
    unittest.main()

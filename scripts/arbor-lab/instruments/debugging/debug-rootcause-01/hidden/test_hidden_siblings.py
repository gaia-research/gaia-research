"""Hidden sibling tests: negative amounts through functions other than line_total.

Every expected value follows from docs/money.md (half away from zero, symmetric
for negatives, round once on the returned value) and the public docstrings.
"""
import unittest
from decimal import Decimal

from tabkit import apply_tax, convert, format_money, prorate


class SiblingTests(unittest.TestCase):
    def test_tax_on_credit_note(self):
        # -10.05 * 8.25% = -0.829125 -> -0.83
        self.assertEqual(apply_tax("-10.05", "8.25"), Decimal("-0.83"))

    def test_tax_on_credit_note_half(self):
        # -19.99 * 5% = -0.9995 -> -1.00
        self.assertEqual(apply_tax("-19.99", "5"), Decimal("-1.00"))

    def test_convert_refund(self):
        # -12.50 * 1.0870 = -13.5875 -> -13.59
        self.assertEqual(convert("-12.50", "1.0870"), Decimal("-13.59"))

    def test_convert_refund_exact(self):
        # -100 * 0.91 = -91.00 exactly
        self.assertEqual(convert("-100", "0.91"), Decimal("-91.00"))

    def test_prorate_credit_exact(self):
        # -30.00 * 7 / 30 = -7.00 exactly
        self.assertEqual(prorate("-30.00", 7, 30), Decimal("-7.00"))

    def test_prorate_credit(self):
        # -49.99 * 10 / 31 = -16.1258... -> -16.13
        self.assertEqual(prorate("-49.99", 10, 31), Decimal("-16.13"))

    def test_format_negative_half(self):
        self.assertEqual(format_money("-2.345"), "-$2.35")

    def test_format_negative_thousands(self):
        self.assertEqual(format_money("-1234.5"), "-$1,234.50")


if __name__ == "__main__":
    unittest.main()

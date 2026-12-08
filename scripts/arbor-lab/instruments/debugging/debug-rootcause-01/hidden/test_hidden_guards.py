"""Hidden guard tests: behaviour that already worked at fixture-head and must keep working."""
import unittest
from decimal import Decimal

from tabkit import (
    apply_tax,
    convert,
    format_money,
    invoice_total,
    line_total,
    prorate,
    round_money,
    to_decimal,
)


class GuardTests(unittest.TestCase):
    def test_round_half_up_positive(self):
        self.assertEqual(round_money("2.345"), Decimal("2.35"))
        self.assertEqual(round_money("0.125"), Decimal("0.13"))

    def test_round_nearest_positive(self):
        self.assertEqual(round_money("2.344"), Decimal("2.34"))
        self.assertEqual(round_money("7"), Decimal("7.00"))

    def test_line_total_half_up(self):
        self.assertEqual(line_total(3, "0.875"), Decimal("2.63"))

    def test_line_total_discount(self):
        self.assertEqual(line_total(4, "2.49", "12.5"), Decimal("8.72"))

    def test_tax_positive(self):
        self.assertEqual(apply_tax("19.99", "5"), Decimal("1.00"))

    def test_convert_positive(self):
        self.assertEqual(convert("100", "0.91"), Decimal("91.00"))

    def test_prorate_positive(self):
        self.assertEqual(prorate("49.99", 10, 31), Decimal("16.13"))

    def test_format_positive(self):
        self.assertEqual(format_money("2.345"), "$2.35")
        self.assertEqual(format_money("0"), "$0.00")

    def test_invoice_total(self):
        totals = invoice_total([(2, "10.00"), (1, "5.50", 10)], tax_rate_percent=5)
        self.assertEqual(totals["subtotal"], Decimal("24.95"))
        self.assertEqual(totals["tax"], Decimal("1.25"))
        self.assertEqual(totals["total"], Decimal("26.20"))

    def test_float_still_rejected(self):
        with self.assertRaises(TypeError):
            to_decimal(0.1)


if __name__ == "__main__":
    unittest.main()

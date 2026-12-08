import unittest
from decimal import Decimal

from tabkit import apply_tax, invoice_total, line_total


class InvoiceTests(unittest.TestCase):
    def test_line_total(self):
        self.assertEqual(line_total(3, "4.99"), Decimal("14.97"))

    def test_line_total_rounds_half_up(self):
        self.assertEqual(line_total(3, "0.875"), Decimal("2.63"))

    def test_line_total_discount(self):
        self.assertEqual(line_total(2, "10.00", 15), Decimal("17.00"))

    def test_line_total_rejects_fractional_quantity(self):
        with self.assertRaises(TypeError):
            line_total(1.5, "2.00")

    def test_refund_line_total(self):
        self.assertEqual(line_total(-1, "4.99"), Decimal("-4.99"))

    def test_apply_tax(self):
        self.assertEqual(apply_tax("10.05", "8.25"), Decimal("0.83"))

    def test_invoice_total(self):
        totals = invoice_total([(2, "10.00"), (1, "5.50", 10)], tax_rate_percent=5)
        self.assertEqual(totals["subtotal"], Decimal("24.95"))
        self.assertEqual(totals["tax"], Decimal("1.25"))
        self.assertEqual(totals["total"], Decimal("26.20"))


if __name__ == "__main__":
    unittest.main()

import unittest
from decimal import Decimal

from tabkit import round_money, to_decimal


class MoneyTests(unittest.TestCase):
    def test_to_decimal_accepts_str_int_decimal(self):
        self.assertEqual(to_decimal("1.10"), Decimal("1.10"))
        self.assertEqual(to_decimal(3), Decimal("3"))
        self.assertEqual(to_decimal(Decimal("0.5")), Decimal("0.5"))

    def test_to_decimal_rejects_float(self):
        with self.assertRaises(TypeError):
            to_decimal(1.1)

    def test_to_decimal_rejects_garbage(self):
        with self.assertRaises(ValueError):
            to_decimal("12,50")

    def test_round_money_nearest_cent(self):
        self.assertEqual(round_money("2.344"), Decimal("2.34"))
        self.assertEqual(round_money("2.346"), Decimal("2.35"))

    def test_round_money_half_rounds_up(self):
        self.assertEqual(round_money("2.345"), Decimal("2.35"))
        self.assertEqual(round_money("0.005"), Decimal("0.01"))


if __name__ == "__main__":
    unittest.main()

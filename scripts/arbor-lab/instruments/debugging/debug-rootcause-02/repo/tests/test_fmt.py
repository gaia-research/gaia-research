import unittest

from tabkit import format_money


class FormatTests(unittest.TestCase):
    def test_format_money(self):
        self.assertEqual(format_money("1234.5"), "$1,234.50")

    def test_format_money_small(self):
        self.assertEqual(format_money("0.005"), "$0.01")

    def test_format_money_symbol(self):
        self.assertEqual(format_money("7", symbol="EUR "), "EUR 7.00")


if __name__ == "__main__":
    unittest.main()

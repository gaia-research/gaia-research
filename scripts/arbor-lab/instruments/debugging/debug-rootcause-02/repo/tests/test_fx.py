import unittest
from decimal import Decimal

from tabkit import convert


class ConvertTests(unittest.TestCase):
    def test_convert(self):
        self.assertEqual(convert("12.50", "1.0870"), Decimal("13.59"))

    def test_convert_rejects_non_positive_rate(self):
        with self.assertRaises(ValueError):
            convert("1.00", "0")


if __name__ == "__main__":
    unittest.main()

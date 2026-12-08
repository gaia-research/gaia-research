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

import unittest

from tally.entries import Entry, parse_amount, parse_csv


class ParseAmountTest(unittest.TestCase):
    def test_whole_and_fraction(self):
        self.assertEqual(parse_amount("12.50"), 1250)
        self.assertEqual(parse_amount("-3"), -300)
        self.assertEqual(parse_amount("0.5"), 50)

    def test_rejects_garbage(self):
        with self.assertRaises(ValueError):
            parse_amount("12.345")


class ParseCsvTest(unittest.TestCase):
    def test_rows_become_entries(self):
        text = "date,category,amount,note\n2026-11-01,rent,-1450.00,Rent\n"
        self.assertEqual(
            parse_csv(text), [Entry("2026-11-01", "rent", -145000, "Rent")]
        )


if __name__ == "__main__":
    unittest.main()

import unittest

from roombook.clock import parse_clock


class ParseClockTest(unittest.TestCase):
    def test_parses_both_hour_widths(self):
        self.assertEqual(parse_clock("9:30"), 570)
        self.assertEqual(parse_clock("09:30"), 570)
        self.assertEqual(parse_clock("23:59"), 1439)

    def test_rejects_bad_times(self):
        for text in ["24:00", "9:60", "930", "9:5", ""]:
            with self.assertRaises(ValueError):
                parse_clock(text)


if __name__ == "__main__":
    unittest.main()

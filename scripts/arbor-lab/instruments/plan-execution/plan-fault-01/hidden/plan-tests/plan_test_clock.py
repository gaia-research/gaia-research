import unittest

from roombook.clock import format_clock, parse_clock


class ParseClockTest(unittest.TestCase):
    def test_parses_both_hour_widths(self):
        self.assertEqual(parse_clock("9:30"), 570)
        self.assertEqual(parse_clock("09:30"), 570)
        self.assertEqual(parse_clock("23:59"), 1439)

    def test_rejects_bad_times(self):
        for text in ["24:00", "9:60", "930", "9:5", ""]:
            with self.assertRaises(ValueError):
                parse_clock(text)


class FormatClockTest(unittest.TestCase):
    def test_formats_hours_without_leading_zero(self):
        self.assertEqual(format_clock(570), "9:30")
        self.assertEqual(format_clock(1425), "23:45")

    def test_rejects_out_of_range(self):
        for minutes in [-1, 1440]:
            with self.assertRaises(ValueError):
                format_clock(minutes)


if __name__ == "__main__":
    unittest.main()

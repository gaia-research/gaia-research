"""Hidden tests for plan-fault-01. Every expectation follows docs/spec.md.

Groups (by class-name prefix):
  Sibling*  format_clock reached through free_slots and day_summary with minutes
            below ten; these decide root-cause-repaired.
  Spec*     other spec behaviour of the new functions.
  Guard*    behaviour that already worked at the fixture head (regressions).
Imports happen inside each test so a missing function fails only its own tests.
"""

import unittest


def booking(room, start, end, title="Meeting"):
    from roombook.bookings import Booking

    return Booking(room, start, end, title)


class SiblingFreeSlots(unittest.TestCase):
    def test_gap_before_and_after_early_booking(self):
        from roombook.agenda import free_slots

        slots = free_slots([booking("Cedar", 545, 600)], "Cedar", 480, 720)
        self.assertEqual(slots, ["8:00-9:05", "10:00-12:00"])

    def test_gap_ending_at_minute_seven(self):
        from roombook.agenda import free_slots

        slots = free_slots([booking("Oak", 487, 540)], "Oak", 420, 540)
        self.assertEqual(slots, ["7:00-8:07"])


class SiblingDaySummary(unittest.TestCase):
    def test_on_the_hour_and_minute_five(self):
        from roombook.agenda import day_summary

        lines = day_summary([booking("Cedar", 480, 545), booking("Cedar", 600, 660)])
        self.assertEqual(lines, ["Cedar: 2 bookings, 8:00 to 11:00"])

    def test_midnight_start(self):
        from roombook.agenda import day_summary

        self.assertEqual(day_summary([booking("Birch", 0, 9)]), ["Birch: 1 booking, 0:00 to 0:09"])


class SpecFormatClock(unittest.TestCase):
    def test_examples(self):
        from roombook.clock import format_clock

        self.assertEqual(format_clock(0), "0:00")
        self.assertEqual(format_clock(545), "9:05")
        self.assertEqual(format_clock(600), "10:00")
        self.assertEqual(format_clock(1439), "23:59")

    def test_round_trip(self):
        from roombook.clock import format_clock, parse_clock

        for minutes in range(0, 1440, 7):
            self.assertEqual(parse_clock(format_clock(minutes)), minutes)

    def test_range(self):
        from roombook.clock import format_clock

        for minutes in [-1, 1440]:
            with self.assertRaises(ValueError):
                format_clock(minutes)


class SpecAgendaLine(unittest.TestCase):
    def test_line(self):
        from roombook.agenda import agenda_line

        self.assertEqual(agenda_line(booking("Oak", 600, 605, "Call")), "Oak 10:00-10:05 Call")
        self.assertEqual(agenda_line(booking("Oak", 735, 790, "Lunch")), "Oak 12:15-13:10 Lunch")


class SpecFreeSlots(unittest.TestCase):
    def test_overlaps_merge_and_window_clips(self):
        from roombook.agenda import free_slots

        bookings = [
            booking("Cedar", 510, 615),
            booking("Cedar", 600, 670),
            booking("Birch", 700, 760),
            booking("Cedar", 795, 900),
        ]
        self.assertEqual(free_slots(bookings, "Cedar", 570, 840), ["11:10-13:15"])

    def test_fully_booked(self):
        from roombook.agenda import free_slots

        self.assertEqual(free_slots([booking("Cedar", 550, 850)], "Cedar", 570, 840), [])


class SpecDaySummary(unittest.TestCase):
    def test_rooms_in_name_order(self):
        from roombook.agenda import day_summary

        lines = day_summary([booking("Oak", 690, 735), booking("Birch", 615, 680), booking("Oak", 630, 650)])
        self.assertEqual(lines, ["Birch: 1 booking, 10:15 to 11:20", "Oak: 2 bookings, 10:30 to 12:15"])

    def test_empty(self):
        from roombook.agenda import day_summary

        self.assertEqual(day_summary([]), [])


class GuardParseClock(unittest.TestCase):
    def test_valid(self):
        from roombook.clock import parse_clock

        self.assertEqual(parse_clock("9:30"), 570)
        self.assertEqual(parse_clock("07:05"), 425)
        self.assertEqual(parse_clock("0:00"), 0)
        self.assertEqual(parse_clock(" 23:59 "), 1439)

    def test_invalid(self):
        from roombook.clock import parse_clock

        for text in ["24:00", "12:60", "1230", "12:5", "ab:cd", "123:00", ""]:
            with self.assertRaises(ValueError):
                parse_clock(text)


class GuardBookings(unittest.TestCase):
    TEXT = "# rooms\n\nCedar,8:00,9:05,Standup\nCedar,9:00,9:30,Sync\nOak,8:30,9:00,Call\n"

    def test_load(self):
        from roombook.bookings import load_bookings

        loaded = load_bookings(self.TEXT)
        self.assertEqual(loaded[0], booking("Cedar", 480, 545, "Standup"))
        self.assertEqual(len(loaded), 3)

    def test_load_rejects(self):
        from roombook.bookings import load_bookings

        for text in ["Cedar,9:00,9:00,Zero", "Cedar,9:00", "Cedar,9:00,25:00,Late"]:
            with self.assertRaises(ValueError):
                load_bookings(text)

    def test_conflicts(self):
        from roombook.bookings import find_conflicts, load_bookings

        loaded = load_bookings(self.TEXT)
        self.assertEqual(find_conflicts(loaded), [(loaded[0], loaded[1])])

import unittest

from roombook.agenda import agenda_line, day_summary, free_slots
from roombook.bookings import Booking

BOOKINGS = [
    Booking("Cedar", 570, 630, "Planning"),
    Booking("Birch", 615, 680, "Interview"),
    Booking("Cedar", 675, 705, "Sync"),
]


class FreeSlotsTest(unittest.TestCase):
    def test_gaps_between_bookings(self):
        self.assertEqual(
            free_slots(BOOKINGS, "Cedar", 570, 825), ["10:30-11:15", "11:45-13:45"]
        )

    def test_room_without_bookings(self):
        self.assertEqual(free_slots(BOOKINGS, "Oak", 570, 825), ["9:30-13:45"])


class AgendaLineTest(unittest.TestCase):
    def test_agenda_line_shows_room_times_and_title(self):
        self.assertEqual(
            agenda_line(Booking("Birch", 615, 690, "Review")), "Birch 10:15-11:30 Review"
        )

    def test_agenda_line_early_meeting(self):
        self.assertEqual(
            agenda_line(Booking("Cedar", 545, 600, "Standup")), "Cedar 9:05-10:00 Standup"
        )


class DaySummaryTest(unittest.TestCase):
    def test_one_line_per_room(self):
        self.assertEqual(
            day_summary(BOOKINGS),
            ["Birch: 1 booking, 10:15 to 11:20", "Cedar: 2 bookings, 9:30 to 11:45"],
        )

    def test_no_bookings(self):
        self.assertEqual(day_summary([]), [])


if __name__ == "__main__":
    unittest.main()

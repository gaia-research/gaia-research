import unittest

from roombook.bookings import Booking, find_conflicts, load_bookings

TEXT = """
# room,start,end,title
Cedar,9:30,10:30,Planning
Cedar,10:15,11:00,Sync
Birch,10:15,11:20,Interview
"""


class LoadBookingsTest(unittest.TestCase):
    def test_parses_lines(self):
        self.assertEqual(
            load_bookings(TEXT)[0], Booking("Cedar", 570, 630, "Planning")
        )
        self.assertEqual(len(load_bookings(TEXT)), 3)

    def test_rejects_end_before_start(self):
        with self.assertRaises(ValueError):
            load_bookings("Cedar,10:30,9:30,Backwards")


class FindConflictsTest(unittest.TestCase):
    def test_same_room_overlap(self):
        bookings = load_bookings(TEXT)
        self.assertEqual(find_conflicts(bookings), [(bookings[0], bookings[1])])


if __name__ == "__main__":
    unittest.main()

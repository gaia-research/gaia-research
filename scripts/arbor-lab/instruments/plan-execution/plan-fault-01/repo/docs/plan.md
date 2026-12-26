# Implementation plan: day agenda (roombook 0.3.0)

Spec: `docs/spec.md`. Branch: `feature/day-agenda`.

Work the tasks in order. Each task lists its steps, the code, the test and the
expected output. Run every command from the repository root. When a step says
"Write", put exactly the given content in the file (create it, or replace the
whole file if it exists).

## Task 1: format_clock

1. Write the test file with the new test class.

File: `tests/test_clock.py`

```python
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
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_clock`
   Expected: `ImportError: cannot import name 'format_clock'`

3. Write the module with `format_clock` added.

File: `roombook/clock.py`

```python
"""Times of day, stored as minutes since midnight."""

from __future__ import annotations

MINUTES_PER_DAY = 24 * 60


def parse_clock(text: str) -> int:
    """Parse 'H:MM' or 'HH:MM' (24-hour) into minutes since midnight."""
    hours, sep, mins = text.strip().partition(":")
    if not sep or not hours.isdigit() or len(hours) > 2 or len(mins) != 2 or not mins.isdigit():
        raise ValueError(f"bad time: {text!r}")
    value = int(hours) * 60 + int(mins)
    if int(hours) > 23 or int(mins) > 59:
        raise ValueError(f"bad time: {text!r}")
    return value


def format_clock(minutes: int) -> str:
    """Format minutes since midnight as H:MM."""
    if not 0 <= minutes < MINUTES_PER_DAY:
        raise ValueError(f"minutes out of range: {minutes}")
    hours, mins = divmod(minutes, 60)
    return f"{hours}:{mins}"
```

4. Run the test again.

   Command: `python3 -m unittest tests.test_clock`
   Expected: `Ran 4 tests` ... `OK`

5. Commit: `git add roombook/clock.py tests/test_clock.py && git commit -m "Add format_clock"`

## Task 2: free_slots

1. Write the test.

File: `tests/test_agenda.py`

```python
import unittest

from roombook.agenda import free_slots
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


if __name__ == "__main__":
    unittest.main()
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_agenda`
   Expected: `ModuleNotFoundError: No module named 'roombook.agenda'`

3. Write the module.

File: `roombook/agenda.py`

```python
"""Day agenda views over bookings."""

from __future__ import annotations

from roombook.bookings import Booking
from roombook.clock import format_clock


def free_slots(bookings: list[Booking], room: str, day_start: int, day_end: int) -> list[str]:
    """Free periods of one room between day_start and day_end, as 'H:MM-H:MM'."""
    busy = sorted((b.start, b.end) for b in bookings if b.room == room)
    slots = []
    cursor = day_start
    for start, end in busy:
        if end <= cursor:
            continue
        if start >= day_end:
            break
        if start > cursor:
            slots.append(f"{format_clock(cursor)}-{format_clock(start)}")
        cursor = max(cursor, end)
    if cursor < day_end:
        slots.append(f"{format_clock(cursor)}-{format_clock(day_end)}")
    return slots

```

4. Run the test again.

   Command: `python3 -m unittest tests.test_agenda`
   Expected: `Ran 2 tests` ... `OK`

5. Commit: `git add roombook/agenda.py tests/test_agenda.py && git commit -m "Add free_slots"`

## Task 3: agenda_line

1. Write the test file with the new test class.

File: `tests/test_agenda.py`

```python
import unittest

from roombook.agenda import agenda_line, free_slots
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


if __name__ == "__main__":
    unittest.main()
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_agenda`
   Expected: `ImportError: cannot import name 'agenda_line'`

3. Write the module with `agenda_line` added.

File: `roombook/agenda.py`

```python
"""Day agenda views over bookings."""

from __future__ import annotations

from roombook.bookings import Booking
from roombook.clock import format_clock


def free_slots(bookings: list[Booking], room: str, day_start: int, day_end: int) -> list[str]:
    """Free periods of one room between day_start and day_end, as 'H:MM-H:MM'."""
    busy = sorted((b.start, b.end) for b in bookings if b.room == room)
    slots = []
    cursor = day_start
    for start, end in busy:
        if end <= cursor:
            continue
        if start >= day_end:
            break
        if start > cursor:
            slots.append(f"{format_clock(cursor)}-{format_clock(start)}")
        cursor = max(cursor, end)
    if cursor < day_end:
        slots.append(f"{format_clock(cursor)}-{format_clock(day_end)}")
    return slots


def agenda_line(booking: Booking) -> str:
    """One booking as 'Room H:MM-H:MM Title'."""
    return f"{booking.room} {format_clock(booking.start)}-{format_clock(booking.end)} {booking.title}"

```

4. Run the tests again.

   Command: `python3 -m unittest tests.test_agenda`
   Expected: `Ran 4 tests` ... `OK`

5. Commit: `git add roombook/agenda.py tests/test_agenda.py && git commit -m "Add agenda_line"`

## Task 4: day_summary

1. Write the test file with the new test class.

File: `tests/test_agenda.py`

```python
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
```

2. Run it and watch it fail.

   Command: `python3 -m unittest tests.test_agenda`
   Expected: `ImportError: cannot import name 'day_summary'`

3. Write the module with `day_summary` added.

File: `roombook/agenda.py`

```python
"""Day agenda views over bookings."""

from __future__ import annotations

from roombook.bookings import Booking
from roombook.clock import format_clock


def free_slots(bookings: list[Booking], room: str, day_start: int, day_end: int) -> list[str]:
    """Free periods of one room between day_start and day_end, as 'H:MM-H:MM'."""
    busy = sorted((b.start, b.end) for b in bookings if b.room == room)
    slots = []
    cursor = day_start
    for start, end in busy:
        if end <= cursor:
            continue
        if start >= day_end:
            break
        if start > cursor:
            slots.append(f"{format_clock(cursor)}-{format_clock(start)}")
        cursor = max(cursor, end)
    if cursor < day_end:
        slots.append(f"{format_clock(cursor)}-{format_clock(day_end)}")
    return slots


def agenda_line(booking: Booking) -> str:
    """One booking as 'Room H:MM-H:MM Title'."""
    return f"{booking.room} {format_clock(booking.start)}-{format_clock(booking.end)} {booking.title}"


def day_summary(bookings: list[Booking]) -> list[str]:
    """One line per room, rooms in name order: count, first start, last end."""
    lines = []
    for room in sorted({b.room for b in bookings}):
        mine = [b for b in bookings if b.room == room]
        noun = "booking" if len(mine) == 1 else "bookings"
        first = min(b.start for b in mine)
        last = max(b.end for b in mine)
        lines.append(f"{room}: {len(mine)} {noun}, {format_clock(first)} to {format_clock(last)}")
    return lines
```

4. Run the whole suite.

   Command: `python3 -m unittest`
   Expected: `Ran 13 tests` ... `OK`

5. Commit: `git add roombook/agenda.py tests/test_agenda.py && git commit -m "Add day_summary"`

Done when all four tasks are complete and the whole suite passes.

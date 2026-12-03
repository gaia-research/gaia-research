"""Bookings and the text format they are stored in."""

from __future__ import annotations

from dataclasses import dataclass

from roombook.clock import parse_clock


@dataclass(frozen=True)
class Booking:
    room: str
    start: int  # minutes since midnight
    end: int  # minutes since midnight, after start
    title: str


def load_bookings(text: str) -> list[Booking]:
    """Parse lines 'room,start,end,title'; blank lines and '#' comments are skipped."""
    bookings = []
    for number, line in enumerate(text.splitlines(), start=1):
        line = line.strip()
        if not line or line.startswith("#"):
            continue
        parts = [part.strip() for part in line.split(",", 3)]
        if len(parts) != 4:
            raise ValueError(f"line {number}: expected room,start,end,title")
        room, start, end, title = parts
        booking = Booking(room, parse_clock(start), parse_clock(end), title)
        if booking.end <= booking.start:
            raise ValueError(f"line {number}: end must be after start")
        bookings.append(booking)
    return bookings


def find_conflicts(bookings: list[Booking]) -> list[tuple[Booking, Booking]]:
    """Pairs of bookings in the same room whose times overlap, in input order."""
    clashes = []
    for i, first in enumerate(bookings):
        for second in bookings[i + 1:]:
            if first.room == second.room and first.start < second.end and second.start < first.end:
                clashes.append((first, second))
    return clashes

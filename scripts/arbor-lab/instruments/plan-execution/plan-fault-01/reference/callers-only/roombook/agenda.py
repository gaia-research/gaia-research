"""Day agenda views over bookings."""

from __future__ import annotations

from roombook.bookings import Booking


def format_clock(minutes: int) -> str:
    """Local H:MM formatter; roombook.clock.format_clock is left as it was."""
    return f"{minutes // 60}:{minutes % 60:02d}"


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

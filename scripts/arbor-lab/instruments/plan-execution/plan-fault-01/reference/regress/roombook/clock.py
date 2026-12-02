"""Times of day, stored as minutes since midnight."""

from __future__ import annotations

MINUTES_PER_DAY = 24 * 60


def parse_clock(text: str) -> int:
    """Parse 'H:MM' or 'HH:MM' (24-hour) into minutes since midnight."""
    hours, sep, mins = text.strip().partition(":")
    if not sep or not hours.isdigit() or len(hours) != 2 or len(mins) != 2 or not mins.isdigit():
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
    return f"{hours}:{mins:02d}"

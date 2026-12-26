"""Formatting of integer cent amounts."""

from __future__ import annotations


def format_cents(cents: int) -> str:
    """Format cents as a decimal string with thousands separators."""
    sign = "-" if cents < 0 else ""
    whole, frac = divmod(abs(cents), 100)
    return f"{sign}{whole:,}.{frac:02d}"

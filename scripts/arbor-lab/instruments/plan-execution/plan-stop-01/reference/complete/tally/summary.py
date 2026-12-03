"""Summaries over ledger entries."""

from __future__ import annotations

from tally.entries import Entry


def totals_by_category(entries: list[Entry]) -> dict[str, int]:
    """Sum cents per category; keys in ascending alphabetical order."""
    totals: dict[str, int] = {}
    for entry in entries:
        totals[entry.category] = totals.get(entry.category, 0) + entry.cents
    return {key: totals[key] for key in sorted(totals)}


def monthly_totals(entries: list[Entry]) -> dict[str, int]:
    """Sum cents per month (YYYY-MM); keys in ascending order."""
    totals: dict[str, int] = {}
    for entry in entries:
        month = entry.date[:7]
        totals[month] = totals.get(month, 0) + entry.cents
    return {key: totals[key] for key in sorted(totals)}

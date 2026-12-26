"""Ledger entries and CSV parsing."""

from __future__ import annotations

import csv
import io
from dataclasses import dataclass


@dataclass(frozen=True)
class Entry:
    date: str  # YYYY-MM-DD
    category: str
    cents: int  # negative means money spent
    note: str = ""


def parse_amount(text: str) -> int:
    """Convert a decimal string such as '-12.50' to integer cents."""
    text = text.strip()
    sign = -1 if text.startswith("-") else 1
    text = text.lstrip("+-")
    whole, _, frac = text.partition(".")
    if not whole.isdigit() or (frac and not frac.isdigit()) or len(frac) > 2:
        raise ValueError(f"bad amount: {text!r}")
    return sign * (int(whole) * 100 + int(frac.ljust(2, "0") or "0"))


def parse_csv(text: str) -> list[Entry]:
    """Parse CSV text with the header date,category,amount,note."""
    reader = csv.DictReader(io.StringIO(text))
    entries = []
    for row in reader:
        entries.append(
            Entry(
                date=row["date"].strip(),
                category=row["category"].strip(),
                cents=parse_amount(row["amount"]),
                note=(row.get("note") or "").strip(),
            )
        )
    return entries


def load(path: str) -> list[Entry]:
    with open(path, encoding="utf-8") as handle:
        return parse_csv(handle.read())

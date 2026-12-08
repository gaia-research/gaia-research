"""Export the reading list as CSV."""

from __future__ import annotations

import csv
import io

from .store import Item

FIELDS = ["id", "title", "url", "author", "kind", "tags", "added", "finished", "notes"]


def to_csv(items: list[Item]) -> str:
    buffer = io.StringIO()
    writer = csv.writer(buffer, lineterminator="\n")
    writer.writerow(FIELDS)
    for item in items:
        writer.writerow([item.id, item.title, item.url, item.author, item.kind, ";".join(item.tags),
                         item.added, item.finished or "", item.notes])
    return buffer.getvalue()

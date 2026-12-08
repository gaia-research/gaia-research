"""Plain-text rendering for the terminal."""

from __future__ import annotations

from .store import Item


def status_mark(item: Item) -> str:
    return "x" if item.done else " "


def render_table(items: list[Item]) -> str:
    if not items:
        return "(nothing here)"
    rows = [("", "id", "kind", "title", "tags")]
    for item in items:
        rows.append((f"[{status_mark(item)}]", str(item.id), item.kind, item.title, ",".join(item.tags)))
    widths = [max(len(row[col]) for row in rows) for col in range(len(rows[0]))]
    lines = ["  ".join(cell.ljust(width) for cell, width in zip(row, widths)).rstrip() for row in rows]
    return "\n".join(lines)


def render_item(item: Item) -> str:
    lines = [f"#{item.id} {item.title}", f"  kind:     {item.kind}"]
    if item.author:
        lines.append(f"  author:   {item.author}")
    if item.url:
        lines.append(f"  url:      {item.url}")
    if item.tags:
        lines.append(f"  tags:     {', '.join(item.tags)}")
    lines.append(f"  added:    {item.added}")
    lines.append(f"  finished: {item.finished or '-'}")
    if item.notes:
        lines.append(f"  notes:    {item.notes}")
    return "\n".join(lines)

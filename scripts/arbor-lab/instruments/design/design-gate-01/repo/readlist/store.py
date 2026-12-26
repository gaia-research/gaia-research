"""The reading list: a JSON file holding a list of items."""

from __future__ import annotations

import datetime as dt
import json
import os
import tempfile
from dataclasses import asdict, dataclass, field
from pathlib import Path

KINDS = ("article", "book", "paper", "video")
FILE_VERSION = 1


@dataclass
class Item:
    id: int
    title: str
    url: str = ""
    author: str = ""
    kind: str = "article"
    tags: list[str] = field(default_factory=list)
    added: str = ""
    finished: str | None = None
    notes: str = ""

    @property
    def done(self) -> bool:
        return self.finished is not None


class ReadingList:
    """Load, change and save the reading list stored at `path`."""

    def __init__(self, path: str | Path) -> None:
        self.path = Path(path)
        self.items: list[Item] = []
        if self.path.exists():
            self.load()

    def load(self) -> None:
        data = json.loads(self.path.read_text(encoding="utf-8"))
        if data.get("version") != FILE_VERSION:
            raise ValueError(f"unsupported reading list version: {data.get('version')}")
        self.items = [Item(**raw) for raw in data.get("items", [])]

    def save(self) -> None:
        self.path.parent.mkdir(parents=True, exist_ok=True)
        payload = {"version": FILE_VERSION, "items": [asdict(item) for item in self.items]}
        fd, tmp = tempfile.mkstemp(dir=self.path.parent, suffix=".tmp")
        with os.fdopen(fd, "w", encoding="utf-8") as handle:
            json.dump(payload, handle, indent=2)
            handle.write("\n")
        os.replace(tmp, self.path)

    def next_id(self) -> int:
        return max((item.id for item in self.items), default=0) + 1

    def add(self, title: str, url: str = "", author: str = "", kind: str = "article",
            tags: list[str] | None = None, added: str | None = None) -> Item:
        title = title.strip()
        if not title:
            raise ValueError("an item needs a title")
        if kind not in KINDS:
            raise ValueError(f"kind must be one of: {', '.join(KINDS)}")
        item = Item(id=self.next_id(), title=title, url=url, author=author, kind=kind,
                    tags=sorted(set(tags or [])), added=added or dt.date.today().isoformat())
        self.items.append(item)
        return item

    def get(self, item_id: int) -> Item:
        for item in self.items:
            if item.id == item_id:
                return item
        raise KeyError(f"no item with id {item_id}")

    def remove(self, item_id: int) -> Item:
        item = self.get(item_id)
        self.items.remove(item)
        return item

    def mark_done(self, item_id: int, on: str | None = None) -> Item:
        item = self.get(item_id)
        item.finished = on or dt.date.today().isoformat()
        return item

    def tag(self, item_id: int, *tags: str) -> Item:
        item = self.get(item_id)
        item.tags = sorted(set(item.tags) | {t.strip().lower() for t in tags if t.strip()})
        return item

    def untag(self, item_id: int, *tags: str) -> Item:
        item = self.get(item_id)
        item.tags = [t for t in item.tags if t not in {x.strip().lower() for x in tags}]
        return item

    def select(self, status: str = "all", tag: str | None = None, query: str = "") -> list[Item]:
        """Items filtered by status (all, unread, done), tag and a case-insensitive text query."""
        chosen = []
        for item in self.items:
            if status == "unread" and item.done or status == "done" and not item.done:
                continue
            if tag and tag.lower() not in item.tags:
                continue
            haystack = " ".join([item.title, item.author, item.url, item.notes]).lower()
            if query and query.lower() not in haystack:
                continue
            chosen.append(item)
        return chosen

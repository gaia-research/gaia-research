"""Plain-file note store: one markdown file per note."""

from __future__ import annotations

import re
from dataclasses import dataclass
from pathlib import Path

from .text import slugify


@dataclass
class Note:
    title: str
    body: str
    path: Path


class NoteStore:
    """Notes live as `<slug>.md` files in one directory."""

    def __init__(self, root: str | Path) -> None:
        self.root = Path(root)

    def filename_for(self, title: str) -> str:
        slug = re.sub(r"-{2,}", "-", slugify(title)).strip("-")
        if not slug:
            slug = "untitled"
        return slug + ".md"

    def path_for(self, title: str) -> Path:
        return self.root / self.filename_for(title)

    def create(self, title: str, body: str = "") -> Note:
        title = title.strip()
        if not title:
            raise ValueError("a note needs a title")
        self.root.mkdir(parents=True, exist_ok=True)
        path = self.path_for(title)
        if path.exists():
            raise FileExistsError(f"a note already uses {path.name}")
        text = f"# {title}\n"
        if body.strip():
            text += "\n" + body.strip() + "\n"
        path.write_text(text, encoding="utf-8")
        return Note(title=title, body=body.strip(), path=path)

    def read(self, filename: str) -> Note:
        path = self.root / filename
        lines = path.read_text(encoding="utf-8").splitlines()
        title = path.stem
        if lines and lines[0].startswith("# "):
            title = lines[0][2:].strip()
            lines = lines[1:]
        body = "\n".join(lines).strip()
        return Note(title=title, body=body, path=path)

    def list(self) -> list[Note]:
        if not self.root.is_dir():
            return []
        return [self.read(path.name) for path in sorted(self.root.glob("*.md"))]

    def find(self, title: str) -> Note | None:
        path = self.path_for(title)
        if not path.exists():
            return None
        return self.read(path.name)

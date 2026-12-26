"""Text helpers shared by the note store and the table-of-contents generator."""

from __future__ import annotations

import re
import unicodedata

_PUNCTUATION = re.compile(r"[^\w\- ]")


def slugify(text: str) -> str:
    """Turn a heading or title into a slug.

    Uses the rule GitHub applies to heading anchors: lowercase the text,
    drop punctuation other than hyphens and underscores, then replace each
    space with a hyphen.
    """
    text = unicodedata.normalize("NFC", text).strip().lower()
    text = _PUNCTUATION.sub("", text)
    return re.sub(r"-{2,}", "-", text.replace(" ", "-")).strip("-")


def word_count(text: str) -> int:
    """Count whitespace-separated words, ignoring markdown heading markers."""
    words = [word for word in text.split() if not set(word) <= {"#"}]
    return len(words)

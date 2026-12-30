"""Tables of contents for markdown files, with GitHub-compatible anchors.

Links in a generated table of contents must land on the same anchors GitHub
creates when it renders the file, so anchors are computed with the same rule.
"""

from __future__ import annotations

import re

from .text import slugify

TOC_START = "<!-- toc -->"
TOC_END = "<!-- tocstop -->"

_HEADING = re.compile(r"^(#{1,6})\s+(.*?)\s*#*\s*$")
_FENCE = re.compile(r"^\s*(```|~~~)")
_LINK = re.compile(r"\[([^\]]*)\]\([^)]*\)")


def strip_inline(text: str) -> str:
    """Remove inline markdown (links, code ticks, emphasis stars) from heading text."""
    text = _LINK.sub(r"\1", text)
    return text.replace("`", "").replace("*", "")


def headings(markdown: str) -> list[tuple[int, str]]:
    """Return (level, text) for each ATX heading outside fenced code blocks."""
    found = []
    in_fence = False
    for line in markdown.splitlines():
        if _FENCE.match(line):
            in_fence = not in_fence
            continue
        if in_fence:
            continue
        match = _HEADING.match(line)
        if match:
            found.append((len(match.group(1)), strip_inline(match.group(2))))
    return found


def heading_anchor(text: str) -> str:
    return slugify(strip_inline(text))


def anchors(markdown: str) -> list[str]:
    """Anchors for every heading, numbering repeats the way GitHub does (-1, -2, ...)."""
    seen: dict[str, int] = {}
    result = []
    for _, text in headings(markdown):
        base = heading_anchor(text)
        count = seen.get(base, 0)
        result.append(base if count == 0 else f"{base}-{count}")
        seen[base] = count + 1
    return result


def build_toc(markdown: str, min_level: int = 2, max_level: int = 3) -> str:
    lines = []
    for (level, text), anchor in zip(headings(markdown), anchors(markdown)):
        if min_level <= level <= max_level:
            indent = "  " * (level - min_level)
            lines.append(f"{indent}- [{text}](#{anchor})")
    return "\n".join(lines)


def toc_block(markdown: str) -> str | None:
    """The text between the toc markers, or None when the file has no markers."""
    start = markdown.find(TOC_START)
    end = markdown.find(TOC_END)
    if start == -1 or end == -1 or end < start:
        return None
    return markdown[start + len(TOC_START):end].strip("\n")


def replace_toc(markdown: str) -> str:
    """Rewrite the block between the toc markers with a fresh table of contents."""
    if toc_block(markdown) is None:
        raise ValueError(f"no {TOC_START} ... {TOC_END} markers found")
    start = markdown.find(TOC_START) + len(TOC_START)
    end = markdown.find(TOC_END)
    return markdown[:start] + "\n" + build_toc(markdown) + "\n" + markdown[end:]

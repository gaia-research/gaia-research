"""Command line entry point: python3 -m notekit <command>."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from .store import NoteStore
from .toc import build_toc, replace_toc


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="notekit", description="Plain markdown notes.")
    parser.add_argument("--dir", default=os.environ.get("NOTEKIT_DIR", "notes"),
                        help="notes directory (default: $NOTEKIT_DIR or ./notes)")
    sub = parser.add_subparsers(dest="command", required=True)

    new = sub.add_parser("new", help="create a note")
    new.add_argument("title")
    new.add_argument("--body", default="")

    sub.add_parser("list", help="list notes")

    toc = sub.add_parser("toc", help="print or update a table of contents")
    toc.add_argument("file")
    toc.add_argument("--write", action="store_true",
                     help="rewrite the block between <!-- toc --> markers in place")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.command == "new":
        note = NoteStore(args.dir).create(args.title, args.body)
        print(note.path)
    elif args.command == "list":
        for note in NoteStore(args.dir).list():
            print(f"{note.path.name}\t{note.title}")
    elif args.command == "toc":
        path = Path(args.file)
        text = path.read_text(encoding="utf-8")
        if args.write:
            path.write_text(replace_toc(text), encoding="utf-8")
        else:
            print(build_toc(text))
    return 0


if __name__ == "__main__":
    sys.exit(main())

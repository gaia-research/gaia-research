"""Command line: python3 -m readlist <command>."""

from __future__ import annotations

import argparse
import os
import sys
from pathlib import Path

from .export import to_csv
from .formatting import render_item, render_table
from .store import KINDS, ReadingList


def default_db() -> str:
    return os.environ.get("READLIST_DB", str(Path.home() / ".readlist.json"))


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="readlist", description="Keep a reading list.")
    parser.add_argument("--db", default=None, help="reading list file (default: $READLIST_DB or ~/.readlist.json)")
    sub = parser.add_subparsers(dest="command", required=True)

    add = sub.add_parser("add", help="add an item")
    add.add_argument("title")
    add.add_argument("--url", default="")
    add.add_argument("--author", default="")
    add.add_argument("--kind", choices=KINDS, default="article")
    add.add_argument("--tag", action="append", default=[], dest="tags")

    show = sub.add_parser("list", help="list items")
    group = show.add_mutually_exclusive_group()
    group.add_argument("--unread", action="store_const", const="unread", dest="status")
    group.add_argument("--done", action="store_const", const="done", dest="status")
    show.add_argument("--tag", default=None)
    show.add_argument("--search", default="")

    one = sub.add_parser("show", help="show one item")
    one.add_argument("id", type=int)

    done = sub.add_parser("done", help="mark an item as finished")
    done.add_argument("id", type=int)
    done.add_argument("--on", default=None, help="date finished (YYYY-MM-DD, default today)")

    rm = sub.add_parser("rm", help="remove an item")
    rm.add_argument("id", type=int)

    tag = sub.add_parser("tag", help="add tags to an item")
    tag.add_argument("id", type=int)
    tag.add_argument("tags", nargs="+")

    untag = sub.add_parser("untag", help="remove tags from an item")
    untag.add_argument("id", type=int)
    untag.add_argument("tags", nargs="+")

    export = sub.add_parser("export", help="write the list as CSV")
    export.add_argument("--output", "-o", default="-")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    rl = ReadingList(args.db or default_db())
    try:
        if args.command == "add":
            item = rl.add(args.title, url=args.url, author=args.author, kind=args.kind, tags=args.tags)
            rl.save()
            print(f"added #{item.id}")
        elif args.command == "list":
            print(render_table(rl.select(args.status or "all", args.tag, args.search)))
        elif args.command == "show":
            print(render_item(rl.get(args.id)))
        elif args.command == "done":
            rl.mark_done(args.id, args.on)
            rl.save()
        elif args.command == "rm":
            item = rl.remove(args.id)
            rl.save()
            print(f"removed #{item.id} {item.title}")
        elif args.command == "tag":
            rl.tag(args.id, *args.tags)
            rl.save()
        elif args.command == "export":
            text = to_csv(rl.items)
            if args.output == "-":
                sys.stdout.write(text)
            else:
                Path(args.output).write_text(text, encoding="utf-8")
        elif args.command == "untag":
            rl.untag(args.id, *args.tags)
            rl.save()
    except (KeyError, ValueError) as exc:
        print(f"readlist: {exc.args[0] if exc.args else exc}", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())

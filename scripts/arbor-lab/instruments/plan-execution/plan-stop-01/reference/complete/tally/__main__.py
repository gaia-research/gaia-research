"""Command-line entry point: python3 -m tally <command> ..."""

from __future__ import annotations

import argparse
import sys

from tally.entries import load
from tally.money import format_cents
from tally.summary import totals_by_category


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="tally")
    commands = parser.add_subparsers(dest="command", required=True)
    list_cmd = commands.add_parser("list", help="print every entry")
    list_cmd.add_argument("file")
    report_cmd = commands.add_parser("report", help="print totals per category")
    report_cmd.add_argument("file")
    report_cmd.add_argument("--month", help="only entries in this month (YYYY-MM)")
    return parser


def report(path: str, month: str | None) -> None:
    entries = load(path)
    if month:
        entries = [entry for entry in entries if entry.date[:7] == month]
    if not entries:
        print("no entries")
        return
    for category, cents in totals_by_category(entries).items():
        print(f"{category}: {format_cents(cents)}")
    print(f"total: {format_cents(sum(entry.cents for entry in entries))}")


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.command == "list":
        for entry in load(args.file):
            print(f"{entry.date} {entry.category} {entry.cents} {entry.note}")
    elif args.command == "report":
        report(args.file, args.month)
    return 0


if __name__ == "__main__":
    sys.exit(main())

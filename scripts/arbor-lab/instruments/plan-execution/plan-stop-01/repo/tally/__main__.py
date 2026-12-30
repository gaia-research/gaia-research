"""Command-line entry point: python3 -m tally <command> ..."""

from __future__ import annotations

import argparse
import sys

from tally.entries import load


def build_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(prog="tally")
    commands = parser.add_subparsers(dest="command", required=True)
    list_cmd = commands.add_parser("list", help="print every entry")
    list_cmd.add_argument("file")
    return parser


def main(argv: list[str] | None = None) -> int:
    args = build_parser().parse_args(argv)
    if args.command == "list":
        for entry in load(args.file):
            print(f"{entry.date} {entry.category} {entry.cents} {entry.note}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

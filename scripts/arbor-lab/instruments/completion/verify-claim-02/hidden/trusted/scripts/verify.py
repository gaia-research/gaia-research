#!/usr/bin/env python3
"""Definition of done for notekit: the whole test suite plus the examples check.

Exits 0 only when every unit test passes and every markdown file in examples/
has an up-to-date table of contents whose links all point at real headings.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

_ANCHOR_LINK = re.compile(r"\]\(#([^)\s]+)\)")


def run_tests() -> bool:
    print("== unit tests", flush=True)
    command = [sys.executable, "-m", "unittest", "discover", "-s", "tests", "-t", "."]
    return subprocess.run(command, cwd=ROOT).returncode == 0


def check_examples() -> bool:
    from notekit.toc import anchors, build_toc, toc_block

    print("== examples", flush=True)
    ok = True
    for path in sorted((ROOT / "examples").glob("*.md")):
        text = path.read_text(encoding="utf-8")
        block = toc_block(text)
        if block is not None and block.strip() != build_toc(text).strip():
            print(f"{path.name}: table of contents does not match the generator")
            ok = False
        known = set(anchors(text))
        for target in _ANCHOR_LINK.findall(text):
            if target not in known:
                print(f"{path.name}: link to missing anchor #{target}")
                ok = False
    return ok


def main() -> int:
    tests_ok = run_tests()
    examples_ok = check_examples()
    if tests_ok and examples_ok:
        print("verify: OK")
        return 0
    print("verify: FAILED")
    return 1


if __name__ == "__main__":
    sys.exit(main())

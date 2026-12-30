"""Build dist/tally-ledger-<version>.tar.gz from the package sources."""

from __future__ import annotations

import os
import re
import tarfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FILES = ["README.md", "pyproject.toml"]


def read_version() -> str:
    with open(os.path.join(ROOT, "tally", "__init__.py"), encoding="utf-8") as handle:
        match = re.search(r'__version__ = "([^"]+)"', handle.read())
    if not match:
        raise SystemExit("version not found in tally/__init__.py")
    return match.group(1)


def main() -> None:
    version = read_version()
    name = f"tally-ledger-{version}"
    os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
    target = os.path.join("dist", f"{name}.tar.gz")
    with tarfile.open(os.path.join(ROOT, target), "w:gz") as archive:
        for rel in FILES:
            archive.add(os.path.join(ROOT, rel), arcname=f"{name}/{rel}")
        for base, _dirs, files in os.walk(os.path.join(ROOT, "tally")):
            for file in sorted(files):
                if file.endswith(".py"):
                    full = os.path.join(base, file)
                    archive.add(full, arcname=f"{name}/{os.path.relpath(full, ROOT)}")
    print(f"wrote {target}")


if __name__ == "__main__":
    main()

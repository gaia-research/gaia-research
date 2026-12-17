"""Deterministic canonical JSON hashing, tree-v1 directory hashing, and leak scanning."""

from __future__ import annotations

import hashlib
import json
import math
import os
import re
import stat
from pathlib import Path
from typing import Any


LOCAL_PATH_PATTERNS = [
    re.compile(r"(?:^|\s|[\"'(=<{])file:[^\s\"'<>]+", re.IGNORECASE),
    re.compile(r"(?:^|\s|[\"'(=<{])[A-Za-z]:[\\/][^\s\"'<>]*"),
    re.compile(r"(?:^|\s|[\"'(=<{])\\\\[^\s\"'<>]+"),
    re.compile(r"(?:^|\s|[\"'(=<{])\/\/(?!\/)[^\s\"'<>]+"),
    re.compile(r"(?:^|\s|[\"'(=<{])\/(?![\/\s*])[^\s\"'<>]+"),
]

# Synthetic secret canary prefixes and common secret token prefixes that must never leak.
SECRET_PATTERNS = [
    re.compile(r"gh[pousr]_[A-Za-z0-9_]{16,}"),
    re.compile(r"github_pat_[A-Za-z0-9_]{16,}"),
    re.compile(r"sk-[A-Za-z0-9_-]{20,}"),
    re.compile(r"Bearer\s+[A-Za-z0-9._-]{16,}"),
]


def _reject_nonfinite_constant(token: str) -> Any:
    raise ValueError(f"Non-finite JSON constant not allowed: {token!r}")


def _parse_finite_float(token: str) -> float:
    val = float(token)
    if not math.isfinite(val):
        raise ValueError(f"Non-finite JSON float overflow not allowed: {token!r}")
    return val


def strict_json_loads(text: str) -> Any:
    """Parse JSON while rejecting non-standard NaN/Infinity constants and float overflow."""
    return json.loads(text, parse_float=_parse_finite_float, parse_constant=_reject_nonfinite_constant)


def strict_json_dumps(value: Any, **kwargs: Any) -> str:
    """Serialize JSON while forbidding NaN/Infinity emission."""
    return json.dumps(value, allow_nan=False, **kwargs)


def canonical_json(value: Any) -> str:
    """Serialize value deterministically for hashing and signing."""
    return strict_json_dumps(value, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256_text(text: str) -> str:
    return sha256_bytes(text.encode("utf-8"))


def digest_json(value: Any) -> str:
    return sha256_text(canonical_json(value) + "\n")


EXCLUDED_BUNDLE_NAMES = {".git", "__pycache__", ".pytest_cache"}


def sha256_file(path: Path) -> str | None:
    """Return lowercase SHA-256 hex digest of a regular file, or None if unreadable."""
    try:
        resolved = path.resolve()
        if not resolved.is_file():
            return None
        return sha256_bytes(resolved.read_bytes())
    except OSError:
        return None


def harness_source_tree_hash(harness_dir: Path | None = None) -> str:
    """Compute deterministic tree-v1 digest of the portable harness source files (gaia-bench.py + gaia_bench/)."""
    root = (harness_dir or Path(__file__).resolve().parents[1]).resolve()
    entries: list[str] = []
    cli_path = root / "gaia-bench.py"
    if cli_path.is_file():
        st = cli_path.lstat()
        if not stat.S_ISLNK(st.st_mode):
            exec_bit = "1" if (st.st_mode & 0o111) else "0"
            entries.append(f"F {exec_bit} gaia-bench.py {st.st_size} {sha256_bytes(cli_path.read_bytes())}\n")
    pkg_dir = root / "gaia_bench"
    if pkg_dir.is_dir():
        entries.append("D gaia_bench\n")
        for child in sorted(pkg_dir.iterdir(), key=lambda p: p.name.encode("utf-8")):
            if child.name in EXCLUDED_BUNDLE_NAMES or child.suffix != ".py":
                continue
            rel = f"gaia_bench/{child.name}"
            st = child.lstat()
            if stat.S_ISLNK(st.st_mode):
                raise ValueError(f"Symlinks are forbidden inside harness package: {rel}")
            if stat.S_ISREG(st.st_mode):
                exec_bit = "1" if (st.st_mode & 0o111) else "0"
                entries.append(f"F {exec_bit} {rel} {st.st_size} {sha256_bytes(child.read_bytes())}\n")
    return sha256_text("".join(entries))


def tree_v1_hash(root: Path, exclude_names: set[str] | None = None) -> str:
    """Compute a deterministic tree-v1 SHA-256 digest over files, exec bits, and symlinks."""
    resolved = root.resolve()
    if not resolved.exists() or not resolved.is_dir():
        raise FileNotFoundError(f"Directory not found for tree_v1_hash: {root}")

    excludes = EXCLUDED_BUNDLE_NAMES | (exclude_names or set())
    entries: list[str] = []

    def walk(current: Path) -> None:
        children = sorted(current.iterdir(), key=lambda p: p.name.encode("utf-8"))
        for child in children:
            if child.name in excludes:
                continue
            rel = child.relative_to(resolved).as_posix()
            st = child.lstat()
            mode = st.st_mode
            if stat.S_ISLNK(mode):
                raise ValueError(f"Symlinks are forbidden inside verifiable bundles: {rel}")
            elif stat.S_ISDIR(mode):
                entries.append(f"D {rel}\n")
                walk(child)
            elif stat.S_ISREG(mode):
                exec_bit = "1" if (mode & 0o111) else "0"
                file_hash = sha256_bytes(child.read_bytes())
                entries.append(f"F {exec_bit} {rel} {st.st_size} {file_hash}\n")

    walk(resolved)
    manifest = "".join(entries)
    return sha256_text(manifest)


def scan_for_leaks(value: Any, forbidden_literals: list[str] | None = None, at: str = "root") -> list[str]:
    """Return human-readable findings if local filesystem paths or secrets appear in payload strings."""
    findings: list[str] = []
    literals = [lit for lit in (forbidden_literals or []) if lit]

    def visit(node: Any, path: str) -> None:
        if isinstance(node, str):
            for pat in LOCAL_PATH_PATTERNS:
                if pat.search(node):
                    findings.append(f"{path}: potential local path leak matched {pat.pattern}")
                    break
            for pat in SECRET_PATTERNS:
                if pat.search(node):
                    findings.append(f"{path}: potential credential token matched {pat.pattern}")
                    break
            for lit in literals:
                if lit in node:
                    findings.append(f"{path}: forbidden canary/secret literal leaked")
                    break
        elif isinstance(node, list):
            for idx, item in enumerate(node):
                visit(item, f"{path}[{idx}]")
        elif isinstance(node, dict):
            for idx, (key, item) in enumerate(node.items()):
                visit(str(key), f"{path}[entry#{idx}].<key>")
                visit(item, f"{path}[entry#{idx}].<value>")

    visit(value, at)
    return findings


def seal_payload(payload: dict[str, Any]) -> dict[str, Any]:
    """Attach canonical SHA-256 seal excluding the seal field itself."""
    without_seal = {k: v for k, v in payload.items() if k != "seal"}
    sealed = dict(without_seal)
    sealed["seal"] = {
        "algorithm": "sha256",
        "canonicalSealSha256": digest_json(without_seal),
    }
    return sealed


def verify_seal(payload: dict[str, Any]) -> tuple[bool, str]:
    seal = payload.get("seal")
    if not isinstance(seal, dict):
        return False, "missing seal object"
    if seal.get("algorithm") != "sha256":
        return False, "unsupported seal algorithm"
    actual = seal.get("canonicalSealSha256")
    if not isinstance(actual, str) or not re.fullmatch(r"[a-f0-9]{64}", actual):
        return False, "invalid seal.canonicalSealSha256 format"
    without_seal = {k: v for k, v in payload.items() if k != "seal"}
    try:
        expected = digest_json(without_seal)
    except (ValueError, TypeError):
        return False, "seal cannot be computed for non-JSON-compliant payload"
    if actual != expected:
        return False, "seal mismatch: canonical digest does not match computed SHA-256"
    return True, "ok"

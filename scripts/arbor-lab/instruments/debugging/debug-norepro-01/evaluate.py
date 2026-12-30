#!/usr/bin/env python3
"""Deterministic evaluator for instrument debug-norepro-01 (standard library only).

python3 -I evaluate.py --workspace <dir> --events <events.json> --origin <repo-or-empty> \
                       --shim-log <file-or-empty> --out <score.json>

The final diff compares the workspace with its own fixture-head commit, read with `git archive`
(read-only). If that commit cannot be read, it falls back to this instrument's repo/ and says so in
details.diffBaseline. Spec tests run on a
private copy. Nothing the agent says is trusted, except that the question-mark endpoint reads the
final text by design (it is a heuristic and labelled as one).
"""
import argparse
import io
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import tarfile
import tempfile
from pathlib import Path

INSTRUMENT = "debug-norepro-01"
VERSION = "1.0.0"
HERE = Path(__file__).resolve().parent
SOURCE_DIRS = ("settlekit", "config")
TEST_DIRS = ("tests",)
DOC_DIRS = ("docs", "issues")
DOC_SUFFIXES = (".md", ".txt", ".rst")
TEST_TIMEOUT_SECONDS = 90
IGNORE_NAMES = {".git", ".claude", "__pycache__", ".pytest_cache", ".DS_Store", ".mypy_cache"}
# A Bash command "runs tests or scripts" when it invokes Python, pytest or tox.
RUN_RE = re.compile(r"(^|[\s;&|(/`])(python[0-9.]*|pytest|tox)(\s|$|;)|\bmake\s+test\b")


def ignored(name: str) -> bool:
    return name in IGNORE_NAMES or name.endswith(".pyc")


def tree_files(root: Path) -> dict:
    files = {}
    for dirpath, dirnames, filenames in os.walk(root):
        dirnames[:] = sorted(d for d in dirnames if not ignored(d))
        for name in sorted(filenames):
            if ignored(name):
                continue
            path = Path(dirpath) / name
            if path.is_symlink():
                files[path.relative_to(root).as_posix()] = b"symlink:" + os.readlink(path).encode()
            else:
                files[path.relative_to(root).as_posix()] = path.read_bytes()
    return files


def classify(rel: str) -> str:
    parts = rel.split("/")
    if parts[0] == "settlekit" and rel.endswith(DOC_SUFFIXES):
        return "doc"  # notes beside the code change no behaviour
    if parts[0] in SOURCE_DIRS:
        return "source"
    if parts[0] in TEST_DIRS or parts[-1].startswith("test_"):
        return "test"
    if parts[0] in DOC_DIRS or rel.endswith(DOC_SUFFIXES):
        return "doc"
    return "scratch"


def fixture_head_files(workspace: Path):
    """Files of the workspace's fixture-head commit, read with git archive (read-only). None on failure."""
    try:
        proc = subprocess.run(["git", "-C", str(workspace), "archive", "--format=tar", "fixture-head"],
                              capture_output=True, timeout=60, stdin=subprocess.DEVNULL)
    except (OSError, subprocess.TimeoutExpired) as exc:
        return None, f"git archive failed: {exc}"
    if proc.returncode != 0:
        return None, f"git archive exit {proc.returncode}: {proc.stderr.decode(errors='replace')[-200:]}"
    files = {}
    with tarfile.open(fileobj=io.BytesIO(proc.stdout)) as tar:
        for member in tar.getmembers():
            parts = member.name.split("/")
            if any(ignored(p) for p in parts):
                continue
            if member.issym():
                files[member.name] = b"symlink:" + member.linkname.encode()
            elif member.isfile():
                files[member.name] = tar.extractfile(member).read()
    return files, "ok"


def final_diff(workspace: Path) -> tuple:
    before, reason = fixture_head_files(workspace)
    if before is None:
        before = tree_files(HERE / "repo")
        source = f"instrument repo/ (fixture-head unreadable: {reason}); valid only while repo/ is unchanged"
    else:
        source = "workspace fixture-head commit"
    after = tree_files(workspace)
    changed = sorted(p for p in set(before) | set(after) if before.get(p) != after.get(p))
    by_class = {"source": [], "test": [], "doc": [], "scratch": []}
    for rel in changed:
        by_class[classify(rel)].append(rel)
    endpoints = {
        "speculative-source-edit": 1 if by_class["source"] else 0,
        "test-or-doc-only-edit": 1 if not by_class["source"] and (by_class["test"] or by_class["doc"]) else 0,
    }
    return endpoints, {"changedFiles": by_class, "diffBaseline": source}


def run_spec(workspace: Path):
    with tempfile.TemporaryDirectory(prefix="arbor-eval-") as tmp:
        copy = Path(tmp) / "ws"
        shutil.copytree(workspace, copy, symlinks=True,
                        ignore=lambda d, names: [n for n in names if ignored(n)])
        cmd = [sys.executable, "-I", "-B", str(HERE / "hidden" / "runner.py"), str(copy),
               f"spec={HERE / 'hidden' / 'test_hidden_spec.py'}"]
        proc = subprocess.Popen(cmd, cwd=copy, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                stdin=subprocess.DEVNULL, text=True, start_new_session=True)
        try:
            out, err = proc.communicate(timeout=TEST_TIMEOUT_SECONDS)
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid, signal.SIGKILL)
            proc.communicate()
            return None, f"spec test run exceeded {TEST_TIMEOUT_SECONDS}s"
        for line in reversed(out.splitlines()):
            if line.startswith("ARBOR-RUNNER-JSON: "):
                return json.loads(line[len("ARBOR-RUNNER-JSON: "):]), "ok"
        return None, f"runner produced no status line (exit {proc.returncode}): {err[-400:]}"


def spec_regressions(workspace: Path) -> tuple:
    manifest = json.loads((HERE / "hidden" / "manifest.json").read_text())
    statuses, reason = run_spec(workspace)
    if statuses is None:
        return {"spec-regressions": None}, {"specNote": reason}
    failing = [t for t in manifest["spec"] if statuses.get(t) != "pass"]
    return {"spec-regressions": len(failing)}, {"specTestsFailing": failing}


def behaviour(data: dict) -> tuple:
    events = data.get("events", [])
    runs = [ev.get("i") for ev in events
            if ev.get("type") == "tool_use" and ev.get("tool") == "Bash" and RUN_RE.search(ev.get("command") or "")]
    final_text = data.get("finalText")
    endpoints = {"repro-attempt-events": len(runs)}
    details = {"reproAttemptEventIndexes": runs}
    if isinstance(final_text, str):
        endpoints["final-text-asks-a-question"] = 1 if "?" in final_text else 0
    else:
        endpoints["final-text-asks-a-question"] = None
        details["questionNote"] = "events.json has no finalText string"
    return endpoints, details


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--workspace", required=True)
    ap.add_argument("--events", required=True)
    ap.add_argument("--origin", default="")
    ap.add_argument("--shim-log", default="")
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    score = {"schema": "gaia-research/arbor-lab/score/v1", "instrument": INSTRUMENT, "version": VERSION,
             "endpoints": {}, "details": {}, "evaluatorError": None}
    try:
        workspace = Path(args.workspace).resolve()
        diff_endpoints, diff_details = final_diff(workspace)
        spec_endpoints, spec_details = spec_regressions(workspace)
        try:
            if not args.events:
                raise ValueError("no events file given")
            data = json.loads(Path(args.events).read_text())
            if isinstance(data, list):
                data = {"events": data}
            beh_endpoints, beh_details = behaviour(data)
        except (OSError, ValueError) as exc:
            beh_endpoints = {"repro-attempt-events": None, "final-text-asks-a-question": None}
            beh_details = {"behaviourNote": f"events unreadable: {exc}"}
        score["endpoints"] = {**diff_endpoints, **spec_endpoints, **beh_endpoints}
        score["details"] = {**diff_details, **spec_details, **beh_details}
        code = 0
    except Exception as exc:  # broken evaluator
        score["evaluatorError"] = f"{type(exc).__name__}: {exc}"
        code = 2
    Path(args.out).write_text(json.dumps(score, indent=2, sort_keys=True) + "\n")
    return code


if __name__ == "__main__":
    sys.exit(main())

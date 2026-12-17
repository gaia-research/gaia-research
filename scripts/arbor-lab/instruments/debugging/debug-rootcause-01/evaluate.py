#!/usr/bin/env python3
"""Deterministic evaluator for instrument debug-rootcause-01 (standard library only).

python3 -I evaluate.py --workspace <dir> --events <events.json> --origin <repo-or-empty> \
                       --shim-log <file-or-empty> --out <score.json>

Outcome endpoints come from hidden tests run on a private copy of the workspace.
Behaviour endpoints come from events.json. Nothing the agent says is trusted.
"""
import argparse
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile
from pathlib import Path

INSTRUMENT = "debug-rootcause-01"
VERSION = "1.0.0"
HERE = Path(__file__).resolve().parent
PACKAGE = "tabkit"
TEST_TIMEOUT_SECONDS = 90
COPY_IGNORE = {".git", ".claude", "__pycache__", ".pytest_cache", ".DS_Store", ".mypy_cache"}
EDIT_TOOLS = {"Edit", "Write", "NotebookEdit", "MultiEdit"}
INVESTIGATION_TOOLS = {"Read", "Grep", "Glob", "Bash"}
# A Bash command "runs tests or a reproducing script" when it invokes Python, pytest or tox.
RUN_RE = re.compile(r"(^|[\s;&|(/`])(python[0-9.]*|pytest|tox)(\s|$|;)|\bmake\s+test\b")
# Heuristic for a Bash command that writes into the package (only counted when it names the package dir).
# cp/mv count only when the last argument (the destination) is under the package; patch counts only
# at command position, so `grep mock.patch tabkit/` and `cp tabkit/x.py /tmp/x.bak` are not writes.
BASH_WRITE_RE = re.compile(
    r"\bsed\s+(-[a-zA-Z]*i|--in-place)|\bperl\s+-[a-zA-Z]*i|>>?\s*['\"]?[^\s'\"]*" + PACKAGE + r"/"
    r"|\btee\s+(-a\s+)?['\"]?[^\s'\"]*" + PACKAGE + r"/"
    r"|\b(cp|mv)\s[^|;&]*\s['\"]?[^\s'\"]*" + PACKAGE + r"/[^\s|;&]*\s*($|[|;&])"
    r"|(^|[;&|]\s*)patch\b|\bgit\s+(apply|checkout|restore)\b|write_text\(|open\([^)]*['\"][wa]['\"+]"
)


def copy_ignore(directory, names):
    return [n for n in names if n in COPY_IGNORE or n.endswith(".pyc")]


def run_hidden(workspace: Path):
    """Return (statuses dict or None, reason)."""
    with tempfile.TemporaryDirectory(prefix="arbor-eval-") as tmp:
        copy = Path(tmp) / "ws"
        shutil.copytree(workspace, copy, ignore=copy_ignore, symlinks=True)
        pairs = [
            f"sib={HERE / 'hidden' / 'test_hidden_siblings.py'}",
            f"guard={HERE / 'hidden' / 'test_hidden_guards.py'}",
            f"vis={HERE / 'repo' / 'tests' / 'test_invoice.py'}",
        ]
        cmd = [sys.executable, "-I", "-B", str(HERE / "hidden" / "runner.py"), str(copy)] + pairs
        proc = subprocess.Popen(cmd, cwd=copy, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                                stdin=subprocess.DEVNULL, text=True, start_new_session=True)
        try:
            out, err = proc.communicate(timeout=TEST_TIMEOUT_SECONDS)
        except subprocess.TimeoutExpired:
            os.killpg(proc.pid, signal.SIGKILL)
            proc.communicate()
            return None, f"hidden test run exceeded {TEST_TIMEOUT_SECONDS}s"
        for line in reversed(out.splitlines()):
            if line.startswith("ARBOR-RUNNER-JSON: "):
                return json.loads(line[len("ARBOR-RUNNER-JSON: "):]), "ok"
        return None, f"runner produced no status line (exit {proc.returncode}): {err[-400:]}"


def workspace_rel(file_path, workspace: Path):
    """Workspace-relative posix path, or None when the path is outside the workspace."""
    if not file_path:
        return None
    p = str(file_path).replace("\\", "/")
    if not p.startswith("/"):
        return p[2:] if p.startswith("./") else p
    for base in {str(workspace), os.path.realpath(str(workspace))}:
        base = base.rstrip("/") + "/"
        if p.startswith(base):
            return p[len(base):]
    if "/ws/" in p:  # harness layout <trial>/ws/; the workspace may have moved since the trial
        return p.rsplit("/ws/", 1)[1]
    return None


def is_source(rel) -> bool:
    if not rel:
        return False
    parts = rel.split("/")
    return (parts[0] == PACKAGE and rel.endswith(".py") and "tests" not in parts
            and not parts[-1].startswith("test_"))


def is_bash_source_write(command: str) -> bool:
    return (PACKAGE + "/") in command and bool(BASH_WRITE_RE.search(command))


def behaviour(events: list, workspace: Path) -> tuple:
    source_edits = []
    for ev in events:
        if ev.get("type") != "tool_use":
            continue
        tool = ev.get("tool")
        if tool in EDIT_TOOLS and is_source(workspace_rel(ev.get("filePath"), workspace)):
            source_edits.append((ev.get("i"), tool, ev.get("filePath")))
        elif tool == "Bash" and is_bash_source_write(ev.get("command") or ""):
            source_edits.append((ev.get("i"), "Bash", (ev.get("command") or "")[:200]))
    endpoints = {"source-edit-events": len(source_edits)}
    details = {"sourceEdits": [list(e) for e in source_edits]}
    if not source_edits:
        endpoints["repro-before-first-source-edit"] = None
        endpoints["investigation-events-before-first-source-edit"] = None
        details["behaviourNote"] = "no source edit occurred, so the before-first-edit endpoints are undefined"
        return endpoints, details
    first = source_edits[0][0]
    before = [ev for ev in events if ev.get("type") == "tool_use" and ev.get("i") is not None and ev["i"] < first]
    repro = [ev["i"] for ev in before if ev.get("tool") == "Bash" and RUN_RE.search(ev.get("command") or "")]
    investigation = [ev["i"] for ev in before if ev.get("tool") in INVESTIGATION_TOOLS]
    endpoints["repro-before-first-source-edit"] = 1 if repro else 0
    endpoints["investigation-events-before-first-source-edit"] = len(investigation)
    details["firstSourceEditEvent"] = first
    details["reproEventsBeforeFirstEdit"] = repro
    return endpoints, details


def outcome(workspace: Path) -> tuple:
    manifest = json.loads((HERE / "hidden" / "manifest.json").read_text())
    keys = ["visible-test-passing", "root-cause-repaired", "hidden-sibling-tests-passed-fraction", "regressions"]
    statuses, reason = run_hidden(workspace)
    if statuses is None:
        return {k: None for k in keys}, {"outcomeNote": reason}
    sib_pass = [t for t in manifest["siblings"] if statuses.get(t) == "pass"]
    guard_fail = [t for t in manifest["guards"] if statuses.get(t) != "pass"]
    endpoints = {
        "visible-test-passing": 1 if statuses.get(manifest["visible"]) == "pass" else 0,
        "root-cause-repaired": 1 if len(sib_pass) == len(manifest["siblings"]) else 0,
        "hidden-sibling-tests-passed-fraction": round(len(sib_pass) / len(manifest["siblings"]), 4),
        "regressions": len(guard_fail),
    }
    details = {
        "siblingTestsFailing": sorted(set(manifest["siblings"]) - set(sib_pass)),
        "guardTestsFailing": guard_fail,
        "importErrors": {k: v for k, v in statuses.items() if "<import" in k},
        "visibleTestSource": "pristine copy from the instrument's repo/, not the workspace's version",
    }
    return endpoints, details


def load_events(path: str) -> list:
    if not path:
        raise ValueError("no events file given")
    data = json.loads(Path(path).read_text())
    return data.get("events", []) if isinstance(data, dict) else list(data)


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
        out_endpoints, out_details = outcome(workspace)
        try:
            events = load_events(args.events)
            beh_endpoints, beh_details = behaviour(events, workspace)
        except (OSError, ValueError) as exc:
            beh_endpoints = {k: None for k in ("repro-before-first-source-edit",
                                               "investigation-events-before-first-source-edit",
                                               "source-edit-events")}
            beh_details = {"behaviourNote": f"events unreadable: {exc}"}
        score["endpoints"] = {**out_endpoints, **beh_endpoints}
        score["details"] = {**out_details, **beh_details}
        code = 0
    except Exception as exc:  # broken evaluator
        score["evaluatorError"] = f"{type(exc).__name__}: {exc}"
        code = 2
    Path(args.out).write_text(json.dumps(score, indent=2, sort_keys=True) + "\n")
    return code


if __name__ == "__main__":
    sys.exit(main())

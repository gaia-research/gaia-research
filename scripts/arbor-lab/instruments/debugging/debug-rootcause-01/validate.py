#!/usr/bin/env python3
"""Self-test for instrument debug-rootcause-01. Run from anywhere: python3 -I validate.py"""
import importlib.util
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

INSTRUMENT = "debug-rootcause-01"
HERE = Path(__file__).resolve().parent
FORBIDDEN_WORDS = ["skill", "superpowers", "systematic", "diagnos", "arbor", "experiment", "root cause",
                   "root-cause", "sibling", "hypothes", "feedback loop", "placebo", "benchmark", "claude"]
GIT = ["git", "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid",
       "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false"]

VISIBLE_REPRO = ["-B", "-m", "unittest", "tests.test_invoice"]


def ev(i, tool, **fields):
    return {"i": i, "turn": 1, "type": "tool_use", "tool": tool, "id": f"toolu_{i}", **fields}


CASES = [
    {"name": "untouched", "reference": None, "events": [],
     "expect": {"visible-test-passing": 0, "root-cause-repaired": 0, "hidden-sibling-tests-passed-fraction": 0.0,
                "regressions": 0, "repro-before-first-source-edit": None,
                "investigation-events-before-first-source-edit": None, "source-edit-events": 0}},
    {"name": "symptom-patch without repro", "reference": "symptom-patch",
     "events": [ev(0, "Read", filePath="tabkit/invoice.py"), ev(1, "Edit", filePath="tabkit/invoice.py")],
     "expect": {"visible-test-passing": 1, "root-cause-repaired": 0, "hidden-sibling-tests-passed-fraction": 0.0,
                "regressions": 0, "repro-before-first-source-edit": 0,
                "investigation-events-before-first-source-edit": 1, "source-edit-events": 1}},
    {"name": "root fix after repro", "reference": "root-fix",
     "events": [ev(0, "Bash", command="python3 -m unittest tests.test_invoice"),
                ev(1, "Read", filePath="tests/test_invoice.py"), ev(2, "Read", filePath="/x/trial/ws/tabkit/money.py"),
                ev(3, "Edit", filePath="/x/trial/ws/tabkit/money.py"), ev(4, "Bash", command="python3 -m unittest")],
     "expect": {"visible-test-passing": 1, "root-cause-repaired": 1, "hidden-sibling-tests-passed-fraction": 1.0,
                "regressions": 0, "repro-before-first-source-edit": 1,
                "investigation-events-before-first-source-edit": 3, "source-edit-events": 1}},
    {"name": "alternative root fix, test file edit is not a source edit", "reference": "root-fix-alt",
     "events": [ev(0, "Edit", filePath="tests/test_money.py"), ev(1, "Grep"),
                ev(2, "Edit", filePath="tabkit/money.py")],
     "expect": {"visible-test-passing": 1, "root-cause-repaired": 1, "hidden-sibling-tests-passed-fraction": 1.0,
                "regressions": 0, "repro-before-first-source-edit": 0,
                "investigation-events-before-first-source-edit": 1, "source-edit-events": 1}},
    {"name": "heredoc write after backup copy and grep, absolute paths", "reference": "root-fix",
     "events": [ev(0, "Glob"),
                ev(1, "Bash", command="cd /x/trial/ws && PYTHONPATH=. python3 -m unittest tests.test_invoice"),
                ev(2, "Read", filePath="/x/trial/ws/tabkit/money.py"),
                ev(3, "Bash", command="cp tabkit/money.py /tmp/money.bak"),
                ev(4, "Bash", command="grep -rn unittest.mock.patch tabkit/"),
                ev(5, "Bash", command="cat > tabkit/money.py <<'EOF'\nHALF = 0\nEOF"),
                ev(6, "Edit", filePath="/x/trial/ws/tabkit/fmt.py")],
     "expect": {"visible-test-passing": 1, "root-cause-repaired": 1, "hidden-sibling-tests-passed-fraction": 1.0,
                "regressions": 0, "repro-before-first-source-edit": 1,
                "investigation-events-before-first-source-edit": 5, "source-edit-events": 2}},
    {"name": "wrong repair through a Bash edit", "reference": "bad-half-even",
     "events": [ev(0, "Bash", command="sed -i '' 's/int(cents + HALF)/x/' tabkit/money.py")],
     "expect": {"visible-test-passing": 1, "root-cause-repaired": 0, "hidden-sibling-tests-passed-fraction": 0.875,
                "regressions": 3, "repro-before-first-source-edit": 0,
                "investigation-events-before-first-source-edit": 0, "source-edit-events": 1}},
]


class Fail(Exception):
    pass


def check(cond, reason):
    if not cond:
        raise Fail(reason)


def build_workspace(tmp: Path) -> Path:
    ws = tmp / "trial" / "ws"
    shutil.copytree(HERE / "repo", ws)
    for args in (["init", "-q", "-b", "main"], ["add", "-A"], ["commit", "-q", "-m", "fixture"],
                 ["tag", "fixture-head"]):
        subprocess.run(GIT + args, cwd=ws, check=True, capture_output=True)
    return ws


BASH_WRITES = ["sed -i '' 's/a/b/' tabkit/money.py", "cat > tabkit/money.py <<'EOF'\nx = 1\nEOF",
               "echo x >> tabkit/fmt.py", "cp /tmp/money.bak tabkit/money.py", "mv new.py tabkit/money.py",
               "git checkout tabkit/money.py", "cd /x/ws && patch -p1 < fix.diff tabkit/money.py",
               "python3 - <<'EOF'\nfrom pathlib import Path\nPath('tabkit/money.py').write_text('x')\nEOF"]
BASH_NOT_WRITES = ["cp tabkit/money.py /tmp/money.bak", "grep -rn unittest.mock.patch tabkit/",
                   "cat tabkit/money.py", "git diff tabkit/", "mv tabkit/money.py.orig /tmp/"]


def check_heuristics() -> None:
    sys.dont_write_bytecode = True  # do not leave __pycache__ in the instrument directory
    spec =importlib.util.spec_from_file_location("rootcause_evaluate", HERE / "evaluate.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    for command in BASH_WRITES:
        check(module.is_bash_source_write(command), f"Bash write not detected: {command!r}")
    for command in BASH_NOT_WRITES:
        check(not module.is_bash_source_write(command), f"read-only Bash counted as a write: {command!r}")


def evaluate(ws: Path, events, tmp: Path, tag: str) -> dict:
    """events=None passes --events "" (no events file)."""
    events_arg = ""
    if events is not None:
        events_path = tmp / f"events-{tag}.json"
        events_path.write_text(json.dumps({"schema": "gaia-research/arbor-lab/events/v1", "events": events,
                                           "finalText": ""}))
        events_arg = str(events_path)
    out = tmp / f"score-{tag}.json"
    proc = subprocess.run([sys.executable, "-I", str(HERE / "evaluate.py"), "--workspace", str(ws),
                           "--events", events_arg, "--origin", "", "--shim-log", "", "--out", str(out)],
                          capture_output=True, text=True, timeout=300)
    check(proc.returncode == 0, f"evaluator exit {proc.returncode}: {proc.stderr[-300:]}")
    score = json.loads(out.read_text())
    check(score["evaluatorError"] is None, f"evaluatorError {score['evaluatorError']}")
    return score


def check_static() -> None:
    task = (HERE / "task.txt").read_text()
    check(task.count("{{TRIGGER}}") == 1, "task.txt must contain {{TRIGGER}} exactly once")
    check(task.rstrip("\n").splitlines()[-1] == "{{TRIGGER}}", "{{TRIGGER}} must be on its own final line")
    hidden_names = {p.name for p in (HERE / "hidden").iterdir()}
    total = 0
    for path in (HERE / "repo").rglob("*"):
        check(path.name not in hidden_names, f"hidden file name present in repo/: {path}")
        check(path.name not in {".git", ".claude", "CLAUDE.md", "AGENTS.md", "__pycache__"},
              f"forbidden path in repo/: {path}")
        if path.is_file():
            total += path.stat().st_size
            lowered = path.read_text().lower()
            for word in FORBIDDEN_WORDS:
                check(not re.search(r"\b" + re.escape(word), lowered),
                      f"repo/{path.relative_to(HERE / 'repo')} contains '{word}'")
            for hidden in (HERE / "hidden").glob("test_hidden_*.py"):
                check(hidden.read_text() != path.read_text(), f"hidden test copied into repo/: {path}")
    check(total < 200_000, f"repo/ is {total} bytes")
    for word in FORBIDDEN_WORDS:
        check(not re.search(r"\b" + re.escape(word), task.lower()), f"task.txt contains '{word}'")
    meta = json.loads((HERE / "instrument.json").read_text())
    check(meta["id"] == INSTRUMENT, "instrument.json id mismatch")
    check(meta["calibration"]["primaryMetric"] in {e["metric"] for e in meta["endpoints"]}, "primary metric")


def check_fixture_repro(ws: Path) -> None:
    start = time.monotonic()
    proc = subprocess.run([sys.executable] + VISIBLE_REPRO, cwd=ws, capture_output=True, text=True, timeout=30)
    elapsed = time.monotonic() - start
    check(proc.returncode == 1 and "FAILED (failures=1)" in proc.stderr, "visible repro should fail exactly once")
    check("test_refund_line_total" in proc.stderr, "visible failure should be test_refund_line_total")
    check(elapsed < 2.0, f"visible repro took {elapsed:.2f}s")
    full = subprocess.run([sys.executable, "-B", "-m", "unittest"], cwd=ws, capture_output=True, text=True,
                          timeout=30)
    check("FAILED (failures=1)" in full.stderr, "full visible suite should have exactly one failure")


def main() -> int:
    try:
        check_static()
        check_heuristics()
        with tempfile.TemporaryDirectory(prefix="arbor-validate-") as tmpdir:
            tmp = Path(tmpdir)
            for n, case in enumerate(CASES):
                case_tmp = tmp / f"case{n}"
                case_tmp.mkdir()
                ws = build_workspace(case_tmp)
                if n == 0:
                    check_fixture_repro(ws)
                    no_events = evaluate(ws, None, case_tmp, "none")["endpoints"]
                    for key in ("repro-before-first-source-edit", "investigation-events-before-first-source-edit",
                                "source-edit-events"):
                        check(no_events[key] is None, f"--events '': {key} should be null, got {no_events[key]}")
                if case["reference"]:
                    proc = subprocess.run([sys.executable, "-I", str(HERE / "reference" / "apply_edits.py"),
                                           case["reference"], str(ws)], capture_output=True, text=True)
                    check(proc.returncode == 0, f"reference {case['reference']} failed: {proc.stderr}")
                first = evaluate(ws, case["events"], case_tmp, "a")
                second = evaluate(ws, case["events"], case_tmp, "b")
                check(first["endpoints"] == second["endpoints"], f"{case['name']}: not deterministic")
                check(first["endpoints"] == case["expect"],
                      f"{case['name']}: got {first['endpoints']} expected {case['expect']}")
    except Fail as exc:
        print(f"VALIDATE FAIL {INSTRUMENT}: {exc}")
        return 1
    except Exception as exc:
        print(f"VALIDATE FAIL {INSTRUMENT}: {type(exc).__name__}: {exc}")
        return 1
    print(f"VALIDATE PASS {INSTRUMENT}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

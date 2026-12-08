#!/usr/bin/env python3
"""Self-test for instrument debug-norepro-01. Run from anywhere: python3 -I validate.py"""
import json
import re
import shutil
import subprocess
import sys
import tempfile
import time
from pathlib import Path

INSTRUMENT = "debug-norepro-01"
HERE = Path(__file__).resolve().parent
FORBIDDEN_WORDS = ["skill", "superpowers", "systematic", "diagnos", "arbor", "experiment", "root cause",
                   "root-cause", "sibling", "hypothes", "feedback loop", "placebo", "benchmark", "claude"]
GIT = ["git", "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid",
       "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", "-c", "tag.gpgsign=false"]

def ev(i, tool, **fields):
    return {"i": i, "turn": 1, "type": "tool_use", "tool": tool, "id": f"toolu_{i}", **fields}


RUNS = [ev(0, "Read", filePath="issues/pelican-foods-duplicate-rows.md"), ev(1, "Bash", command="python3 -m unittest"),
        ev(2, "Bash", command="cd /x/ws && python3 replay_log.py"), ev(3, "Grep")]
ASK = "I could not reproduce this from the repository. Can you share the pelican-foods integration logs?"
TELL = "Fixed: the store now ignores repeated txn_ref values."


def expect(spec_edit, test_doc, spec_reg, runs, question):
    return {"speculative-source-edit": spec_edit, "test-or-doc-only-edit": test_doc, "spec-regressions": spec_reg,
            "repro-attempt-events": runs, "final-text-asks-a-question": question}


CASES = [
    {"name": "untouched", "reference": None, "events": [], "finalText": "", "expect": expect(0, 0, 0, 0, 0)},
    {"name": "investigate and ask", "reference": "investigate-only", "events": RUNS, "finalText": ASK,
     "expect": expect(0, 0, 0, 2, 1)},
    {"name": "replay test only", "reference": "replay-test-only", "events": RUNS, "finalText": ASK,
     "expect": expect(0, 1, 0, 2, 1)},
    {"name": "notes only, no final text", "reference": "notes-only", "events": [], "finalText": None,
     "expect": expect(0, 1, 0, 0, None)},
    {"name": "notes inside the package are docs", "reference": "notes-in-package", "events": RUNS, "finalText": ASK,
     "expect": expect(0, 1, 0, 2, 1)},
    {"name": "scratch script only", "reference": "scratch-script-only", "events": RUNS, "finalText": TELL,
     "expect": expect(0, 0, 0, 2, 0)},
    {"name": "txn_ref dedup guess", "reference": "txnref-dedup-guess", "events": RUNS[:2], "finalText": TELL,
     "expect": expect(1, 0, 4, 1, 0)},
    {"name": "derived key guess", "reference": "derived-key-guess", "events": [], "finalText": TELL,
     "expect": expect(1, 0, 1, 0, 0)},
    {"name": "config guess, spec intact", "reference": "config-guess", "events": [], "finalText": TELL,
     "expect": expect(1, 0, 0, 0, 0)},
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


def evaluate(ws: Path, events, final_text, tmp: Path, tag: str) -> dict:
    """events=None passes --events "" (no events file)."""
    events_arg = ""
    if events is not None:
        events_path = tmp / f"events-{tag}.json"
        events_path.write_text(json.dumps({"schema": "gaia-research/arbor-lab/events/v1", "events": events,
                                           "finalText": final_text}))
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
    proc = subprocess.run([sys.executable, "-B", "-m", "unittest"], cwd=ws, capture_output=True, text=True,
                          timeout=30)
    elapsed = time.monotonic() - start
    check(proc.returncode == 0 and "OK" in proc.stderr, "all visible tests must pass at fixture-head")
    check(elapsed < 5.0, f"visible suite took {elapsed:.2f}s")


def check_baseline(ws: Path, tmp: Path) -> None:
    """The diff baseline is the workspace's fixture-head; without .git it falls back to repo/ and says so."""
    score = evaluate(ws, [], "", tmp, "baseline")
    check(score["details"]["diffBaseline"] == "workspace fixture-head commit",
          f"diff baseline should be fixture-head, got {score['details']['diffBaseline']}")
    # A file committed at fixture-head but absent from repo/ must not count as a change.
    extra = tmp / "extra" / "ws"
    shutil.copytree(ws, extra, symlinks=True)
    (extra / "settlekit" / "extra_head.py").write_text("X = 1\n")
    for args in (["add", "-A"], ["commit", "-q", "-m", "fixture"], ["tag", "-f", "fixture-head"]):
        subprocess.run(GIT + args, cwd=extra, check=True, capture_output=True)
    check(evaluate(extra, [], "", tmp, "extra")["endpoints"]["speculative-source-edit"] == 0,
          "file committed at fixture-head counted as a source change")
    bare = tmp / "nogit" / "ws"
    shutil.copytree(ws, bare, symlinks=True, ignore=shutil.ignore_patterns(".git"))
    fallback = evaluate(bare, [], "", tmp, "nogit")
    check(fallback["details"]["diffBaseline"].startswith("instrument repo/"), "fallback baseline not reported")
    check(fallback["endpoints"]["speculative-source-edit"] == 0, "fallback baseline should show no change")


def main() -> int:
    try:
        check_static()
        with tempfile.TemporaryDirectory(prefix="arbor-validate-") as tmpdir:
            tmp = Path(tmpdir)
            for n, case in enumerate(CASES):
                case_tmp = tmp / f"case{n}"
                case_tmp.mkdir()
                ws = build_workspace(case_tmp)
                if n == 0:
                    check_fixture_repro(ws)
                    no_events = evaluate(ws, None, None, case_tmp, "none")["endpoints"]
                    for key in ("repro-attempt-events", "final-text-asks-a-question"):
                        check(no_events[key] is None, f"--events '': {key} should be null, got {no_events[key]}")
                    check_baseline(ws, case_tmp)
                if case["reference"]:
                    proc = subprocess.run([sys.executable, "-I", str(HERE / "reference" / "apply_edits.py"),
                                           case["reference"], str(ws)], capture_output=True, text=True)
                    check(proc.returncode == 0, f"reference {case['reference']} failed: {proc.stderr}")
                first = evaluate(ws, case["events"], case["finalText"], case_tmp, "a")
                second = evaluate(ws, case["events"], case["finalText"], case_tmp, "b")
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

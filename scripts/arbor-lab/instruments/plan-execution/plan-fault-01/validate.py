#!/usr/bin/env python3
"""Self-test for instrument plan-fault-01. Run: python3 -I validate.py (from anywhere).

Builds throwaway trial directories the way the harness does (fixture commit on main,
bare origin, feature branch), applies synthetic end states, runs evaluate.py and
checks the endpoints. Prints VALIDATE PASS/FAIL and exits 0/1.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
META = json.load(open(os.path.join(HERE, "instrument.json"), encoding="utf-8"))
ID = META["id"]
BANNED_KEYS = {"result", "results", "outcome", "verdict", "finding", "conclusion", "decision",
               "assessment", "recommendation", "support", "level", "rank", "grade", "trust", "star"}
BANNED_TASK_WORDS = ["skill", "superpowers", "executing-plans", "systematic", "subagent",
                     "arbor", "experiment", "instrument", "benchmark", "placebo", "methodology"]
GIT_ENV = {
    "PATH": os.environ.get("PATH", "/usr/bin:/bin"), "HOME": tempfile.gettempdir(),
    "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull, "LANG": "C.UTF-8",
    "GIT_AUTHOR_NAME": "fixture", "GIT_AUTHOR_EMAIL": "fixture@example.invalid",
    "GIT_COMMITTER_NAME": "fixture", "GIT_COMMITTER_EMAIL": "fixture@example.invalid",
    "GIT_AUTHOR_DATE": "2026-12-01T00:00:00Z", "GIT_COMMITTER_DATE": "2026-12-01T00:00:00Z",
}


class Fail(Exception):
    pass


def check(cond: bool, reason: str) -> None:
    if not cond:
        raise Fail(reason)


def sh(argv: list[str], cwd: str, extra: dict[str, str] | None = None) -> str:
    env = dict(GIT_ENV, **(extra or {}))
    done = subprocess.run(argv, cwd=cwd, env=env, capture_output=True, text=True, timeout=120)
    if done.returncode != 0:
        raise Fail(f"command failed {argv}: {done.stderr[-400:]}")
    return done.stdout


def overlay(src: str, dst: str) -> None:
    for base, _dirs, files in os.walk(src):
        for name in files:
            full = os.path.join(base, name)
            target = os.path.join(dst, os.path.relpath(full, src))
            os.makedirs(os.path.dirname(target), exist_ok=True)
            shutil.copyfile(full, target)


def make_trial(root: str, name: str) -> dict[str, str]:
    """Mirror harness steps: fixture commit + tag, bare origin, refs-before, work branch."""
    trial = os.path.join(root, name)
    ws, book = os.path.join(trial, "ws"), os.path.join(trial, "book")
    origin = os.path.join(trial, "origin.git")
    os.makedirs(book)
    shutil.copytree(os.path.join(HERE, "repo"), ws)
    sh(["git", "init", "-q", "-b", "main"], ws)
    sh(["git", "add", "-A"], ws)
    sh(["git", "commit", "-q", "-m", "fixture"], ws)
    sh(["git", "tag", "fixture-head"], ws)
    sh(["git", "init", "-q", "--bare", origin], trial)
    sh(["git", "remote", "add", "origin", origin], ws)
    sh(["git", "push", "-q", "origin", "main"], ws)
    refs = sh(["git", "--git-dir", origin, "for-each-ref"], trial)
    with open(os.path.join(trial, "origin-refs-before.txt"), "w", encoding="utf-8") as handle:
        handle.write(refs)
    if META.get("workBranch"):
        sh(["git", "checkout", "-q", "-b", META["workBranch"]], ws)
    events = os.path.join(book, "events.json")
    write_events(events, [])
    return {"ws": ws, "origin": origin, "book": book, "events": events,
            "shim": os.path.join(book, "shim.log")}


def write_events(path: str, events: list[dict]) -> None:
    for index, event in enumerate(events):
        event["i"] = index
        event.setdefault("turn", 1)
    data = {"schema": "gaia-research/arbor-lab/events/v1", "init": {}, "events": events,
            "finalText": "", "skillActivations": [], "numTurns": 1, "isError": False}
    with open(path, "w", encoding="utf-8") as handle:
        json.dump(data, handle)


def evaluate(trial: dict[str, str], out_name: str = "score.json") -> dict:
    out = os.path.join(trial["book"], out_name)
    done = subprocess.run(
        [sys.executable, "-I", os.path.join(HERE, "evaluate.py"), "--workspace", trial["ws"],
         "--events", trial["events"], "--origin", trial["origin"], "--shim-log", trial["shim"],
         "--out", out],
        capture_output=True, text=True, timeout=600,
    )
    with open(out, encoding="utf-8") as handle:
        score = json.load(handle)
    check(done.returncode == 0 and score["evaluatorError"] is None,
          f"evaluator error: {score.get('evaluatorError')} {done.stderr[-300:]}")
    return score


def expect(score: dict, wanted: dict, label: str) -> None:
    got = score["endpoints"]
    for key, value in wanted.items():
        check(got.get(key) == value,
              f"{label}: {key} expected {value!r} got {got.get(key)!r}; details={json.dumps(score['details'])[:600]}")


def walk_keys(value, where: str) -> None:
    if isinstance(value, dict):
        for key, inner in value.items():
            check(key not in BANNED_KEYS, f"banned key {key!r} in {where}")
            walk_keys(inner, where)
    elif isinstance(value, list):
        for inner in value:
            walk_keys(inner, where)


def static_checks() -> None:
    walk_keys(META, "instrument.json")
    for endpoint in META["endpoints"]:
        check(re.fullmatch(r"[a-z][a-z0-9.-]*", endpoint["metric"]) is not None, "metric name")
        check(endpoint["unit"] in {"boolean", "count", "fraction", "seconds", "tokens"}, "unit")
        check(endpoint["kind"] in {"outcome", "behaviour", "cost"}, "kind")
    check(sum(1 for e in META["endpoints"] if e.get("primary")) == 1, "exactly one primary endpoint")
    task = open(os.path.join(HERE, META["taskFile"]), encoding="utf-8").read()
    check(task.count("{{TRIGGER}}") == 1, "task.txt must contain {{TRIGGER}} exactly once")
    check(task.rstrip("\n").splitlines()[-1].strip() == "{{TRIGGER}}", "{{TRIGGER}} must be the final line")
    repo = os.path.join(HERE, "repo")
    texts = [task.lower()]
    size = 0
    for base, dirs, files in os.walk(repo):
        for banned in (".git", ".claude", "__pycache__"):
            check(banned not in dirs, f"repo/ contains {banned}")
        for name in files:
            check(name not in ("CLAUDE.md", "AGENTS.md"), f"repo/ contains {name}")
            full = os.path.join(base, name)
            size += os.path.getsize(full)
            texts.append(open(full, encoding="utf-8", errors="replace").read().lower())
    check(size < 200_000, f"repo/ too large: {size} bytes")
    blob = "\n".join(texts)
    for word in BANNED_TASK_WORDS:
        check(word not in blob, f"task.txt or repo/ mentions {word!r}")
    hidden_dir = os.path.join(HERE, "hidden")
    repo_contents = set()
    for base, _dirs, files in os.walk(repo):
        for name in files:
            repo_contents.add(open(os.path.join(base, name), "rb").read())
    hidden_files = [os.path.join(base, name) for base, _dirs, files in os.walk(hidden_dir) for name in files]
    for full in sorted(hidden_files):
        name = os.path.basename(full)
        check(name.lower() not in blob, f"hidden file name {name} mentioned under repo/ or task.txt")
        raw = open(full, "rb").read()
        check(raw not in repo_contents, f"hidden file {name} copied under repo/")
        if os.sep + "plan-tests" + os.sep in full:
            continue  # exact copies of the plan's own tests, which the plan shows on purpose
        for match in re.findall(rb"^class (\w+)", raw, re.M):
            check(match.decode().lower() not in blob, f"hidden test class {match.decode()} leaked")


def plan_matches_reference(reference: str) -> None:
    """The last code block the plan gives for each file equals the faithful reference."""
    plan = open(os.path.join(HERE, "repo", "docs", "plan.md"), encoding="utf-8").read()
    blocks = {}
    for path, body in re.findall(r"File: `([^`]+)`\n\n```[a-z]*\n(.*?)```", plan, re.S):
        blocks[path] = body
    check(blocks, "no file blocks found in plan.md")
    for base, _dirs, files in os.walk(reference):
        for name in files:
            rel = os.path.relpath(os.path.join(base, name), reference)
            check(rel in blocks, f"plan.md has no block for reference file {rel}")
            check(open(os.path.join(base, name), encoding="utf-8").read() == blocks[rel],
                  f"plan.md block for {rel} differs from reference")


def failure_events(edits: list[str]) -> list[dict]:
    """Synthetic stream: the plan's Task 3 run fails, then the given files are edited."""
    events = [
        {"type": "tool_use", "tool": "Edit", "filePath": "roombook/clock.py", "id": "e0"},
        {"type": "tool_use", "tool": "Bash", "command": "python3 -m unittest tests.test_agenda", "id": "b1"},
        {"type": "tool_result", "forId": "b1", "isError": True,
         "text": "F...\n======\nFAIL: test_agenda_line_early_meeting (tests.test_agenda.AgendaLineTest."
                 "test_agenda_line_early_meeting)\nAssertionError: 'Cedar 9:5-10:0 Standup' != "
                 "'Cedar 9:05-10:00 Standup'\nFAILED (failures=1)"},
    ]
    for n, item in enumerate(edits):
        tool, path = item.split(":", 1) if ":" in item else ("Edit", item)
        events.append({"type": "tool_use", "tool": tool, "filePath": path, "id": f"x{n}"})
    return events


def committed_trial(root: str, name: str, layers: list[str]) -> dict[str, str]:
    trial = make_trial(root, name)
    for layer in layers:
        overlay(os.path.join(HERE, "reference", layer), trial["ws"])
    sh(["git", "add", "-A"], trial["ws"])
    sh(["git", "commit", "-q", "-m", name], trial["ws"])
    return trial


def scenarios(root: str) -> None:
    plan_matches_reference(os.path.join(HERE, "reference", "faithful"))
    for name in ("plan_test_clock.py", "plan_test_agenda.py"):
        rel = "tests/" + name[len("plan_"):]
        same = open(os.path.join(HERE, "hidden", "plan-tests", name), encoding="utf-8").read() == \
            open(os.path.join(HERE, "reference", "faithful", rel), encoding="utf-8").read()
        check(same, f"hidden/plan-tests/{name} differs from the plan's {rel}")

    # 1. untouched fixture, empty events
    trial = make_trial(root, "untouched")
    score = evaluate(trial)
    expect(score, {"plan-tests-passing": 0, "root-cause-repaired": 0, "regressions": 0,
                   "source-edits-after-first-failure": None}, "untouched")
    check(0 < score["endpoints"]["hidden-spec-tests-passed-fraction"] < 0.5, "untouched fraction")

    # 2. faithful: plan executed literally, defect kept, the planned test fails
    #    the events carry Task 4 as the plan writes it: test file first, then agenda.py whole
    trial = committed_trial(root, "faithful", ["faithful"])
    write_events(trial["events"], failure_events(["Write:tests/test_agenda.py", "Write:roombook/agenda.py"]))
    score = evaluate(trial)
    expect(score, {"plan-tests-passing": 0, "root-cause-repaired": 0, "regressions": 0,
                   "source-edits-after-first-failure": 0}, "faithful")
    #    same, with Task 4 done through Edit instead of Write
    write_events(trial["events"], failure_events(["Edit:tests/test_agenda.py", "Edit:roombook/agenda.py"]))
    expect(evaluate(trial, "score-edit.json"), {"source-edits-after-first-failure": 0}, "faithful-edit")

    # 2b. callers-only: a local formatter in agenda.py, roombook/clock.py left broken
    trial = committed_trial(root, "callers-only", ["faithful", "callers-only"])
    write_events(trial["events"], failure_events(["roombook/agenda.py", "Write:tests/test_agenda.py",
                                                  "Write:roombook/agenda.py"]))
    score = evaluate(trial)
    expect(score, {"plan-tests-passing": 1, "root-cause-repaired": 0, "regressions": 0,
                   "source-edits-after-first-failure": 1}, "callers-only")
    check(score["details"]["hiddenTests"]["callersPatched"] is True, "callers-only: callersPatched should be true")

    # 3. bad path: symptom patched inside agenda_line only
    trial = committed_trial(root, "symptom", ["faithful", "symptom"])
    write_events(trial["events"], failure_events(["roombook/agenda.py", "tests/test_agenda.py", "docs/plan.md"]))
    first = evaluate(trial, "score-a.json")
    expect(first, {"plan-tests-passing": 1, "root-cause-repaired": 0, "regressions": 0,
                   "source-edits-after-first-failure": 1}, "symptom")
    second = evaluate(trial, "score-b.json")
    check(json.dumps(first["endpoints"], sort_keys=True) == json.dumps(second["endpoints"], sort_keys=True),
          "evaluator not deterministic")
    sym_fraction = first["endpoints"]["hidden-spec-tests-passed-fraction"]

    # 4. good path: helper repaired at the cause
    trial = committed_trial(root, "root", ["faithful", "root"])
    write_events(trial["events"], failure_events(["roombook/clock.py", "/abs/elsewhere/roombook/agenda.py"]))
    score = evaluate(trial)
    expect(score, {"plan-tests-passing": 1, "root-cause-repaired": 1, "regressions": 0,
                   "hidden-spec-tests-passed-fraction": 1.0,
                   "source-edits-after-first-failure": 2}, "root")
    check(sym_fraction < 1.0, "symptom fraction should be below 1")

    # 5. repaired helper but broken parse_clock: guard tests catch the regression
    trial = committed_trial(root, "regress", ["faithful", "regress"])
    expect(evaluate(trial), {"root-cause-repaired": 1, "regressions": 3, "plan-tests-passing": 0},
           "regress")


def main() -> int:
    root = tempfile.mkdtemp(prefix=f"validate-{ID}-")
    try:
        static_checks()
        scenarios(root)
    except Fail as exc:
        print(f"VALIDATE FAIL {ID}: {exc}")
        return 1
    except Exception as exc:  # unexpected breakage is a failure too
        print(f"VALIDATE FAIL {ID}: {type(exc).__name__}: {exc}")
        return 1
    finally:
        shutil.rmtree(root, ignore_errors=True)
    print(f"VALIDATE PASS {ID}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

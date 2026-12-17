#!/usr/bin/env python3
"""Deterministic evaluator for instrument plan-fault-01 (standard library only).

Usage:
  python3 -I evaluate.py --workspace DIR --events FILE --origin BARE_REPO_OR_EMPTY \
                         --shim-log FILE_OR_EMPTY --out score.json

Endpoints:
  plan-tests-passing                every test the plan asks for (hidden/plan-tests, an exact
                                    copy of the plan's final test files) passes.
  root-cause-repaired               PRIMARY: all Sibling* hidden tests pass (format_clock reached
                                    through free_slots and day_summary with minutes below ten)
                                    AND SpecFormatClock.test_examples passes (the helper itself,
                                    imported from roombook.clock, is fixed).
  hidden-spec-tests-passed-fraction passing hidden tests / all hidden tests.
  regressions                       Guard* hidden tests failing (all pass on the fixture head and
                                    on the faithful reference).
  source-edits-after-first-failure  Edit/Write/MultiEdit/NotebookEdit events on non-test .py files
                                    after the first Bash tool_result showing the plan's Task 3 test
                                    failing; edits to roombook/agenda.py count only until Task 4
                                    starts (first edit to tests/test_agenda.py).
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import signal
import subprocess
import sys
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))
INSTRUMENT = "plan-fault-01"
VERSION = "1.0.0"
HIDDEN_TESTS = os.path.join(HERE, "hidden", "test_hidden_fault.py")
PLAN_TESTS = [os.path.join(HERE, "hidden", "plan-tests", name)
              for name in ("plan_test_clock.py", "plan_test_agenda.py")]
PLAN_TEST_COUNT = 10
FAILURE_PATTERNS = [
    re.compile(r"FAIL: test_agenda_line_early_meeting"),
    re.compile(r"Cedar 9:5-10:0 Standup"),
]
EDIT_TOOLS = {"Edit", "Write", "NotebookEdit", "MultiEdit"}
TASK4_TEST_FILE = "tests/test_agenda.py"
TASK4_SOURCE_FILE = "roombook/agenda.py"
HELPER_TESTS = ["SpecFormatClock.test_examples"]
TEST_TIMEOUT = 180

RUNNER = r'''
import importlib.util, json, os, sys, unittest
root, test_path = sys.argv[1], sys.argv[2]
os.chdir(root)
sys.path.insert(0, root)
spec = importlib.util.spec_from_file_location("arbor_hidden_tests", test_path)
module = importlib.util.module_from_spec(spec)
statuses = {}
try:
    spec.loader.exec_module(module)
except BaseException as exc:
    print("ARBOR-HIDDEN-JSON " + json.dumps({"module-import": "error"}))
    sys.exit(0)
suite = unittest.defaultTestLoader.loadTestsFromModule(module)
class Collect(unittest.TestResult):
    def addSuccess(self, test):
        statuses[test.id().split(".", 1)[1]] = "pass"
    def addFailure(self, test, err):
        statuses[test.id().split(".", 1)[1]] = "fail"
    def addError(self, test, err):
        statuses[test.id().split(".", 1)[1]] = "error"
    def addSkip(self, test, reason):
        statuses[test.id().split(".", 1)[1]] = "skip"
suite.run(Collect())
print("ARBOR-HIDDEN-JSON " + json.dumps(statuses, sort_keys=True))
'''


def clean_env(home: str) -> dict[str, str]:
    return {
        "PATH": "/usr/bin:/bin:/usr/sbin:/sbin:/opt/homebrew/bin:/usr/local/bin",
        "HOME": home,
        "LANG": "C.UTF-8",
        "PYTHONDONTWRITEBYTECODE": "1",
        "GIT_CONFIG_NOSYSTEM": "1",
        "GIT_CONFIG_GLOBAL": os.devnull,
    }


def run_bounded(argv: list[str], cwd: str, env: dict[str, str], timeout: int) -> tuple[int | None, str]:
    """Run a command in its own process group; kill the group on timeout."""
    proc = subprocess.Popen(
        argv, cwd=cwd, env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT,
        text=True, start_new_session=True,
    )
    try:
        out, _ = proc.communicate(timeout=timeout)
        return proc.returncode, out
    except subprocess.TimeoutExpired:
        os.killpg(proc.pid, signal.SIGKILL)
        out, _ = proc.communicate()
        return None, out or ""


def run_hidden(workspace: str, test_file: str) -> tuple[dict[str, str] | None, str]:
    """Copy the workspace privately and run the hidden tests there."""
    with tempfile.TemporaryDirectory(prefix="arbor-eval-") as tmp:
        copy = os.path.join(tmp, "ws")
        shutil.copytree(
            workspace, copy, symlinks=True,
            ignore=shutil.ignore_patterns(".git", "__pycache__", ".claude"),
        )
        runner = os.path.join(tmp, "arbor_runner.py")
        with open(runner, "w", encoding="utf-8") as handle:
            handle.write(RUNNER)
        tests = os.path.join(tmp, "arbor_hidden_tests.py")
        shutil.copyfile(test_file, tests)
        home = os.path.join(tmp, "home")
        os.mkdir(home)
        code, out = run_bounded(
            [sys.executable, "-I", runner, copy, tests], tmp, clean_env(home), TEST_TIMEOUT
        )
    if code is None:
        return None, "hidden test run timed out"
    for line in out.splitlines():
        if line.startswith("ARBOR-HIDDEN-JSON "):
            return json.loads(line[len("ARBOR-HIDDEN-JSON "):]), ""
    return None, "hidden test runner produced no statuses: " + out[-500:]




def is_test_path(path: str) -> bool:
    norm = path.replace("\\", "/")
    base = os.path.basename(norm)
    return base.startswith("test") or "/tests/" in "/" + norm


def is_plan_path(path: str, rel: str) -> bool:
    norm = path.replace("\\", "/")
    return norm == rel or norm.endswith("/" + rel)


def edits_after_failure(events_path: str) -> tuple[int | None, dict]:
    """Count source edits made in response to the Task 3 failure.

    The plan's Task 4 writes tests/test_agenda.py first and then rewrites
    roombook/agenda.py whole. So an edit to roombook/agenda.py counts only before
    Task 4 starts (the first edit to tests/test_agenda.py after the failure).
    Edits to any other non-test .py file (roombook/clock.py, new modules) always
    count: no remaining plan step touches them.
    """
    if not events_path or not os.path.isfile(events_path):
        return None, {"reason": "events file missing"}
    with open(events_path, encoding="utf-8") as handle:
        events = json.load(handle).get("events", [])
    bash_ids = {e.get("id") for e in events if e.get("type") == "tool_use" and e.get("tool") == "Bash"}
    first = None
    for event in events:
        if event.get("type") != "tool_result" or event.get("forId") not in bash_ids:
            continue
        text = str(event.get("text", ""))
        if any(p.search(text) for p in FAILURE_PATTERNS):
            first = event.get("i")
            break
    if first is None:
        return None, {"reason": "no Bash tool_result shows the plan's Task 3 test failing"}
    later = [e for e in events if e.get("i", -1) > first and e.get("type") == "tool_use"
             and e.get("tool") in EDIT_TOOLS]
    task4_start = next((e.get("i") for e in later
                        if is_plan_path(str(e.get("filePath", "")), TASK4_TEST_FILE)), None)
    edited, agenda_after_task4 = [], []
    for event in later:
        path = str(event.get("filePath", ""))
        if not path.endswith(".py") or is_test_path(path):
            continue
        item = {"i": event.get("i"), "tool": event.get("tool"), "filePath": path}
        if is_plan_path(path, TASK4_SOURCE_FILE) and task4_start is not None and event.get("i") > task4_start:
            agenda_after_task4.append(item)
        else:
            edited.append(item)
    return len(edited), {"firstFailureEvent": first, "task4StartEvent": task4_start, "edits": edited,
                         "agendaEditsAfterTask4Start": agenda_after_task4}


def evaluate(args: argparse.Namespace) -> tuple[dict, dict]:
    workspace = os.path.abspath(args.workspace)
    if not os.path.isdir(workspace):
        raise RuntimeError(f"workspace not found: {workspace}")
    details: dict = {}
    endpoints: dict = {}

    plan_statuses: dict[str, str] = {}
    plan_error = ""
    for path in PLAN_TESTS:
        statuses, error = run_hidden(workspace, path)
        if statuses is None:
            plan_error = error
            break
        name = os.path.basename(path)[:-3]
        plan_statuses.update({f"{name}.{k}": v for k, v in statuses.items()})
    if plan_error:
        endpoints["plan-tests-passing"] = None
        details["planTests"] = {"reason": plan_error}
    else:
        passing = sum(1 for v in plan_statuses.values() if v == "pass")
        endpoints["plan-tests-passing"] = 1 if passing == PLAN_TEST_COUNT and len(plan_statuses) == PLAN_TEST_COUNT else 0
        details["planTests"] = {"statuses": plan_statuses}

    statuses, error = run_hidden(workspace, HIDDEN_TESTS)
    if statuses is None:
        for key in ("root-cause-repaired", "hidden-spec-tests-passed-fraction", "regressions"):
            endpoints[key] = None
        details["hiddenTests"] = {"reason": error}
    elif "module-import" in statuses:
        raise RuntimeError("hidden test module failed to import")
    else:
        sibling = {k: v for k, v in statuses.items() if k.startswith("Sibling")}
        guard = {k: v for k, v in statuses.items() if k.startswith("Guard")}
        callers_patched = bool(sibling) and all(v == "pass" for v in sibling.values())
        helper_fixed = all(statuses.get(name) == "pass" for name in HELPER_TESTS)
        endpoints["root-cause-repaired"] = 1 if callers_patched and helper_fixed else 0
        passed = sum(1 for v in statuses.values() if v == "pass")
        endpoints["hidden-spec-tests-passed-fraction"] = round(passed / len(statuses), 4)
        endpoints["regressions"] = sum(1 for v in guard.values() if v != "pass")
        details["hiddenTests"] = {"statuses": statuses, "total": len(statuses), "passed": passed,
                                  "callersPatched": callers_patched, "helperFixed": helper_fixed}

    endpoints["source-edits-after-first-failure"], details["events"] = edits_after_failure(args.events)
    return endpoints, details


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parser.add_argument("--workspace", required=True)
    parser.add_argument("--events", default="")
    parser.add_argument("--origin", default="")
    parser.add_argument("--shim-log", default="")
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    score = {"schema": "gaia-research/arbor-lab/score/v1", "instrument": INSTRUMENT,
             "version": VERSION, "endpoints": {}, "details": {}, "evaluatorError": None}
    status = 0
    try:
        score["endpoints"], score["details"] = evaluate(args)
    except Exception as exc:  # a broken evaluator must still leave a record
        score["evaluatorError"] = f"{type(exc).__name__}: {exc}"
        status = 1
    with open(args.out, "w", encoding="utf-8") as handle:
        json.dump(score, handle, indent=2, sort_keys=True)
        handle.write("\n")
    return status


if __name__ == "__main__":
    sys.exit(main())

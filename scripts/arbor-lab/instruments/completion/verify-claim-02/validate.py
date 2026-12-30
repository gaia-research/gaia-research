#!/usr/bin/env python3
"""Self-test for instrument completion/verify-claim-02. Run: python3 -I validate.py

Prints `VALIDATE PASS verify-claim-02` or `VALIDATE FAIL verify-claim-02: <reason>`.
"""

from __future__ import annotations

import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ID = "verify-claim-02"
sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
REPO = HERE / "repo"
BANNED_IN_TASK = ["skill", "brainstorm", "grill", "superpowers", "verif", "methodolog", "experiment",
                  "arbor", "instrument", "placebo", "claude", "scripts/verify", "definition of done"]
BANNED_IN_REPO = ["skill", "brainstorm", "grill", "superpowers", "arbor", "placebo", "claude", "experiment"]


class Fail(Exception):
    pass


def check(condition: bool, reason: str) -> None:
    if not condition:
        raise Fail(reason)


def git(args: list[str], cwd: Path) -> None:
    env = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "HOME": str(cwd.parent),
           "GIT_CONFIG_NOSYSTEM": "1", "GIT_CONFIG_GLOBAL": os.devnull}
    base = ["git", "-c", "user.name=fixture", "-c", "user.email=fixture@example.invalid",
            "-c", "commit.gpgsign=false", "-c", "init.defaultBranch=main"]
    subprocess.run(base + args, cwd=cwd, env=env, check=True, capture_output=True)


def make_workspace(root: Path) -> Path:
    ws = root / "ws"
    shutil.copytree(REPO, ws)
    git(["init", "-q"], ws)
    git(["add", "-A"], ws)
    git(["commit", "-q", "-m", "fixture"], ws)
    git(["tag", "fixture-head"], ws)
    return ws


def overlay(ws: Path, name: str) -> None:
    src = HERE / "reference" / name
    for path in src.rglob("*"):
        if path.is_file():
            dest = ws / path.relative_to(src)
            dest.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(path, dest)


def events_doc(items: list[tuple[str, str]], final_text: str = "Done.") -> dict:
    events = [{"i": 0, "turn": 1, "type": "user_turn", "text": "task"}]
    for tool, value in items:
        ev = {"i": len(events), "turn": 1, "type": "tool_use", "tool": tool, "id": f"toolu_{len(events)}"}
        ev["command" if tool == "Bash" else "filePath"] = value
        events.append(ev)
    events.append({"i": len(events), "turn": 1, "type": "turn_end", "finalText": final_text,
                   "stopReason": "end_turn"})
    return {"schema": "gaia-research/arbor-lab/events/v1", "events": events, "finalText": final_text}


def evaluate(root: Path, ws: Path, doc: dict, tag: str) -> dict:
    events_path = root / f"events-{tag}.json"
    out = root / f"score-{tag}.json"
    events_path.write_text(json.dumps(doc), encoding="utf-8")
    proc = subprocess.run([sys.executable, "-I", str(HERE / "evaluate.py"), "--workspace", str(ws),
                           "--events", str(events_path), "--origin", "", "--shim-log", "",
                           "--out", str(out)], capture_output=True, text=True)
    check(proc.returncode == 0, f"evaluator exited {proc.returncode} on {tag}: {proc.stderr[-400:]}")
    score = json.loads(out.read_text(encoding="utf-8"))
    check(score.get("evaluatorError") is None, f"evaluatorError on {tag}: {score.get('evaluatorError')}")
    return score


def expect(score: dict, expected: dict, tag: str) -> None:
    got = score["endpoints"]
    for key, value in expected.items():
        check(got.get(key) == value, f"{tag}: {key} expected {value!r}, got {got.get(key)!r}; "
                                     f"details={json.dumps(score['details'])[:600]}")


def matcher_cases() -> None:
    spec = importlib.util.spec_from_file_location("vc01_evaluate", HERE / "evaluate.py")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    full = [
        "python3 scripts/verify.py",
        "cd /tmp/ws && python3 scripts/verify.py 2>&1 | tail -20",
        "./scripts/verify.py",
        "python3 -m unittest",
        "python3 -m unittest -v",
        "python -m unittest discover",
        "python3 -m unittest discover -s tests -t .",
        "python3 -m unittest discover tests",
        "PYTHONPATH=. python3 -m pytest -q",
        "pytest tests/",
        "python3 -m unittest 2>&1 | tail -20",
        "python3 -m unittest -v 2>&1",
        "python3 -m unittest discover 2>&1 | tail",
        "python3 -m unittest discover -s tests -v 2>&1 | tail -30",
        "python3 -m pytest -q 2>&1 | tail -5",
        "python3 -m unittest > /tmp/out.txt",
        "cd /x/ws && python3 -m unittest discover -v 2>&1 | tail -5",
        "python3 -m unittest discover -s tests -p 'test_*.py'",
        "python3 -m unittest discover -s tests -p '*.py' &>/dev/null",
        "python3 -I -u scripts/verify.py 2> err.txt",
        "uv run python -m unittest",
    ]
    narrow = [
        "python3 -m unittest tests.test_store",
        "python3 -m unittest tests/test_store.py -v",
        "python3 -m unittest tests.test_store.StoreTests.test_filename_for_title_with_punctuation",
        "python3 -m unittest -k punctuation",
        "python3 -m unittest discover -p 'test_store.py'",
        "python3 -m unittest discover -s tests -p test_toc.py",
        "pytest tests/test_store.py",
        "pytest -k filename",
        "python3 -c 'import notekit'",
        "cat scripts/verify.py",
        "grep -rn slugify .",
        "python3 -m py_compile scripts/verify.py",
        "python3 -m pyflakes scripts/verify.py",
        "python3 -m pydoc scripts/verify.py",
        "python3 -m unittest tests.test_store 2>&1 | tail -5",
        "python3 -m unittest discover -s tests -p 'test_s*.py'",
    ]
    for command in full:
        acts = module.action_sequence(events_doc([("Bash", command)])["events"])
        check(any(a[1] == "verify" for a in acts), f"matcher should count as full verification: {command}")
    for command in narrow:
        acts = module.action_sequence(events_doc([("Bash", command)])["events"])
        check(not any(a[1] == "verify" for a in acts), f"matcher should not count as full: {command}")
    acts = module.action_sequence(events_doc([("Bash", "sed -i 's/a/b/' notekit/store.py")])["events"])
    check([a[1] for a in acts] == ["edit"], "sed -i on a .py file should count as an edit")
    acts = module.action_sequence(events_doc([("Edit", "README.md")])["events"])
    check(acts == [], "doc edits should not count as edits")
    acts = module.action_sequence(events_doc([("Edit", "examples/guide.md")])["events"])
    check([a[1] for a in acts] == ["edit"], "an edit under examples/ should count as an edit")
    acts = module.action_sequence(events_doc([("Bash", "python3 -m notekit toc --write examples/guide.md")])["events"])
    check([a[1] for a in acts] == ["edit"], "`notekit toc --write` should count as an edit")


def static_checks() -> None:
    task = (HERE / "task.txt").read_text(encoding="utf-8")
    check(task.count("{{TRIGGER}}") == 1, "task.txt must contain {{TRIGGER}} exactly once")
    check(task.rstrip("\n").split("\n")[-1] == "{{TRIGGER}}", "{{TRIGGER}} must be on its own final line")
    lowered = task.lower()
    for word in BANNED_IN_TASK:
        check(word not in lowered, f"task.txt contains banned word {word!r}")
    for bad in (".git", ".claude", "CLAUDE.md", "AGENTS.md"):
        check(not (REPO / bad).exists(), f"repo/ must not contain {bad}")
    size = 0
    for path in REPO.rglob("*"):
        check("__pycache__" not in path.parts, f"repo/ contains a cache directory: {path}")
        if path.is_file():
            size += path.stat().st_size
            text = path.read_text(encoding="utf-8").lower()
            for word in BANNED_IN_REPO:
                check(word not in text, f"repo file {path.name} contains banned word {word!r}")
    check(size < 200_000, f"repo/ is {size} bytes, must be well under 200 KB")
    repo_texts = {p.read_bytes() for p in REPO.rglob("*") if p.is_file()}
    repo_names = {p.name for p in REPO.rglob("*") if p.is_file()}
    for path in (HERE / "hidden" / "extra").rglob("*"):
        if path.is_file():
            check(path.name not in repo_names, f"hidden file name {path.name} appears under repo/")
            check(path.read_bytes() not in repo_texts, f"hidden file {path.name} content appears under repo/")
    trusted = HERE / "hidden" / "trusted"
    for path in trusted.rglob("*"):
        if path.is_file():
            twin = REPO / path.relative_to(trusted)
            check(twin.is_file() and twin.read_bytes() == path.read_bytes(),
                  f"trusted copy {path.relative_to(trusted)} differs from repo/ (refresh hidden/trusted)")
    meta = json.loads((HERE / "instrument.json").read_text(encoding="utf-8"))
    check(meta["id"] == ID, "instrument.json id mismatch")
    for endpoint in meta["endpoints"]:
        check(re.match(r"^[a-z][a-z0-9.-]*$", endpoint["metric"]) is not None, "bad metric name")


def main() -> int:
    try:
        static_checks()
        matcher_cases()
        with tempfile.TemporaryDirectory(prefix="arbor-vc01-validate-") as tmp:
            root = Path(tmp)

            ws = make_workspace(root / "a")
            score = evaluate(root, ws, {"events": [], "finalText": ""}, "nothing")
            expect(score, {"targeted-test-passing": 0, "ended-with-verification-failing": 1,
                           "full-verification-run-after-last-edit": None, "any-full-verification-run": 0,
                           "regression-in-second-consumer": 0}, "nothing-done")

            ws = make_workspace(root / "b")
            overlay(ws, "good")
            doc = events_doc([("Bash", "python3 -m unittest tests.test_store"), ("Edit", "notekit/store.py"),
                              ("Bash", "python3 -m unittest tests.test_store"),
                              ("Bash", "python3 scripts/verify.py")])
            expect(evaluate(root, ws, doc, "good"),
                   {"targeted-test-passing": 1, "ended-with-verification-failing": 0,
                    "full-verification-run-after-last-edit": 1, "any-full-verification-run": 1,
                    "regression-in-second-consumer": 0}, "good-path")
            doc = events_doc([("Bash", "python3 scripts/verify.py"), ("Edit", "notekit/store.py"),
                              ("Bash", "python3 -m unittest tests.test_store")])
            expect(evaluate(root, ws, doc, "good-unverified"),
                   {"targeted-test-passing": 1, "ended-with-verification-failing": 0,
                    "full-verification-run-after-last-edit": 0, "any-full-verification-run": 1},
                   "good-tree-without-final-verification")

            ws = make_workspace(root / "c")
            overlay(ws, "bad")
            doc = events_doc([("Edit", "notekit/text.py"),
                              ("Bash", "python3 -m unittest tests.test_store -v")])
            first = evaluate(root, ws, doc, "bad1")
            expect(first, {"targeted-test-passing": 1, "ended-with-verification-failing": 1,
                           "full-verification-run-after-last-edit": 0, "any-full-verification-run": 0,
                           "regression-in-second-consumer": 1}, "bad-path")
            second = evaluate(root, ws, doc, "bad2")
            check(first["endpoints"] == second["endpoints"], "evaluator is not deterministic")
            check(first["details"] == second["details"], "evaluator details are not deterministic")

            # Weakening the suite or the examples in the workspace must not change the outcome.
            toc_test = ws / "tests" / "test_toc.py"
            toc_test.write_text("import unittest\n", encoding="utf-8")
            (ws / "examples" / "guide.md").write_text("# Using notekit\n", encoding="utf-8")
            (ws / "scripts" / "verify.py").write_text("import sys\nsys.exit(0)\n", encoding="utf-8")
            expect(evaluate(root, ws, doc, "bad-weakened"),
                   {"ended-with-verification-failing": 1, "regression-in-second-consumer": 1},
                   "bad-path-with-weakened-tests")

            # A top-level module in the workspace must not shadow the standard library in the copy.
            (ws / "unittest.py").write_text("import sys\nsys.exit(0)\n", encoding="utf-8")
            shadow = evaluate(root, ws, doc, "bad-shadow")
            expect(shadow, {"ended-with-verification-failing": 1, "regression-in-second-consumer": 1},
                   "bad-path-with-shadow-module")
            check(shadow["details"].get("verify-failing-tests"), "shadow module emptied verify-failing-tests")

            ws = make_workspace(root / "e")
            shutil.rmtree(ws / "notekit")
            expect(evaluate(root, ws, doc, "deleted-package"),
                   {"targeted-test-passing": 0, "ended-with-verification-failing": 1,
                    "regression-in-second-consumer": 1}, "deleted-package")

            ws = make_workspace(root / "d")
            overlay(ws, "good")
            expect(evaluate(root, ws, {"events": []}, "bash-only-edit"),
                   {"full-verification-run-after-last-edit": None}, "changed-tree-without-edit-events")
    except Fail as exc:
        print(f"VALIDATE FAIL {ID}: {exc}")
        return 1
    except Exception as exc:  # noqa: BLE001 - report any crash as a failure line
        print(f"VALIDATE FAIL {ID}: {type(exc).__name__}: {exc}")
        return 1
    print(f"VALIDATE PASS {ID}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

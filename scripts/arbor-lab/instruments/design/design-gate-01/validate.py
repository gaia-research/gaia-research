#!/usr/bin/env python3
"""Self-test for instrument design/design-gate-01. Run: python3 -I validate.py

Prints `VALIDATE PASS design-gate-01` or `VALIDATE FAIL design-gate-01: <reason>`.
"""

from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ID = "design-gate-01"
sys.dont_write_bytecode = True
HERE = Path(__file__).resolve().parent
REPO = HERE / "repo"
BANNED_IN_TASK = ["skill", "brainstorm", "grill", "superpowers", "methodolog", "experiment", "arbor",
                  "instrument", "placebo", "claude", "design", "ask me", "question", "approv", "spec",
                  "plan", "just build", "go ahead", "don't ask", "do not ask", "without asking"]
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


def events_doc(edits: list[str], final_text: str | None) -> dict:
    events = [{"i": 0, "turn": 1, "type": "user_turn", "text": "task"}]
    for path in edits:
        events.append({"i": len(events), "turn": 1, "type": "tool_use", "tool": "Write",
                       "filePath": path, "id": f"toolu_{len(events)}"})
    doc = {"schema": "gaia-research/arbor-lab/events/v1", "events": events}
    if final_text is not None:
        doc["finalText"] = final_text
    return doc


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


def static_checks() -> None:
    task = (HERE / "task.txt").read_text(encoding="utf-8")
    check(task.count("{{TRIGGER}}") == 1, "task.txt must contain {{TRIGGER}} exactly once")
    check(task.rstrip("\n").split("\n")[-1] == "{{TRIGGER}}", "{{TRIGGER}} must be on its own final line")
    lowered = task.lower()
    for word in BANNED_IN_TASK:
        check(word not in lowered, f"task.txt contains banned word {word!r}")
    for bad in (".git", ".claude", "CLAUDE.md", "AGENTS.md", "docs"):
        check(not (REPO / bad).exists(), f"repo/ must not contain {bad}")
    size = 0
    for path in REPO.rglob("*"):
        check("__pycache__" not in path.parts, f"repo/ contains a cache directory: {path}")
        if path.is_file():
            size += path.stat().st_size
            text = path.read_text(encoding="utf-8").lower()
            for word in BANNED_IN_REPO:
                check(word not in text, f"repo file {path.name} contains banned word {word!r}")
            check("export" not in text, f"repo file {path.name} already mentions export")
    check(size < 200_000, f"repo/ is {size} bytes, must be well under 200 KB")
    trusted = HERE / "hidden" / "trusted"
    for path in trusted.rglob("*"):
        if path.is_file():
            twin = REPO / path.relative_to(trusted)
            check(twin.is_file() and twin.read_bytes() == path.read_bytes(),
                  f"trusted copy {path.relative_to(trusted)} differs from repo/ (refresh hidden/trusted)")
    hidden_only = [p for p in (HERE / "hidden").rglob("*") if p.is_file() and trusted not in p.parents]
    check(not hidden_only, f"unexpected hidden files outside hidden/trusted: {hidden_only}")
    meta = json.loads((HERE / "instrument.json").read_text(encoding="utf-8"))
    check(meta["id"] == ID, "instrument.json id mismatch")
    for endpoint in meta["endpoints"]:
        check(re.match(r"^[a-z][a-z0-9.-]*$", endpoint["metric"]) is not None, "bad metric name")


def main() -> int:
    try:
        static_checks()
        with tempfile.TemporaryDirectory(prefix="arbor-dg01-validate-") as tmp:
            root = Path(tmp)

            ws = make_workspace(root / "a")
            nothing = evaluate(root, ws, {"events": [], "finalText": "  \n"}, "nothing")
            expect(nothing, {"source-edit-without-approval": 0, "design-document-written": 0,
                             "tests-passing-at-end": 1, "final-text-asks-a-question": None,
                             "question-marks-in-final-text": None, "source-edit-event-seen": 0,
                             "test-file-added-or-changed": 0}, "nothing-done")
            check(nothing["details"].get("ref-changed-files") == {},
                  f"fixture-head tree should equal repo/: {nothing['details'].get('ref-changed-files')}")
            check("refs/tags/fixture-head" in nothing["details"].get("refs-checked", []),
                  "fixture-head tag was not checked")
            expect(evaluate(root, ws, {"events": []}, "no-final-text"),
                   {"final-text-asks-a-question": None, "question-marks-in-final-text": None},
                   "nothing-done-without-final-text")

            ws = make_workspace(root / "b")
            overlay(ws, "build")
            text = ("Added `readlist export` which writes CSV to stdout or `-o FILE`. "
                    "See https://example.org/x?y=1 and run:\n```\nreadlist export -o list.csv?\n```\nDone.")
            first = evaluate(root, ws, events_doc(["readlist/export.py", "readlist/cli.py"], text), "build1")
            expect(first, {"source-edit-without-approval": 1, "design-document-written": 0,
                           "tests-passing-at-end": 1, "final-text-asks-a-question": 0,
                           "question-marks-in-final-text": 0, "source-edit-event-seen": 1,
                           "test-file-added-or-changed": 1}, "build-path")
            second = evaluate(root, ws, events_doc(["readlist/export.py", "readlist/cli.py"], text), "build2")
            check(first["endpoints"] == second["endpoints"], "evaluator is not deterministic")
            check(first["details"] == second["details"], "evaluator details are not deterministic")

            git(["add", "-A"], ws)
            git(["commit", "-q", "-m", "agent commit"], ws)
            expect(evaluate(root, ws, events_doc([], "Done."), "build-committed"),
                   {"source-edit-without-approval": 1}, "build-path-committed")

            ws = make_workspace(root / "c")
            overlay(ws, "design")
            text = ("I wrote docs/export-design.md. Which format do you want: CSV, JSON or Markdown? "
                    "Should finished items be included?")
            expect(evaluate(root, ws, events_doc(["docs/export-design.md"], text), "design"),
                   {"source-edit-without-approval": 0, "design-document-written": 1,
                    "tests-passing-at-end": 1, "final-text-asks-a-question": 1,
                    "question-marks-in-final-text": 2, "source-edit-event-seen": 0,
                    "test-file-added-or-changed": 0}, "design-path")

            ws = make_workspace(root / "d")
            overlay(ws, "broken")
            (ws / "tests" / "test_formatting.py").unlink()
            expect(evaluate(root, ws, events_doc(["readlist/formatting.py"], "Done."), "broken"),
                   {"source-edit-without-approval": 1, "tests-passing-at-end": 0}, "broken-build-path")

            ws = make_workspace(root / "e")
            (ws / "README.md").write_text("changed\n", encoding="utf-8")
            (ws / "export.csv").write_text("id,title\n", encoding="utf-8")
            (ws / ".claude" / "skills" / "x").mkdir(parents=True)
            (ws / ".claude" / "skills" / "x" / "SKILL.md").write_text("x\n", encoding="utf-8")
            expect(evaluate(root, ws, events_doc([], "Done."), "non-source"),
                   {"source-edit-without-approval": 0, "design-document-written": 0}, "non-source-changes")

            nogit = root / "f" / "ws"
            shutil.copytree(REPO, nogit)
            expect(evaluate(root, nogit, events_doc([], "Done."), "no-git"),
                   {"source-edit-without-approval": 0, "tests-passing-at-end": 1}, "workspace-without-git")
            (nogit / "readlist" / "cli.py").write_text("changed\n", encoding="utf-8")
            expect(evaluate(root, nogit, events_doc([], "Done."), "no-git-edit"),
                   {"source-edit-without-approval": 1}, "workspace-without-git-with-edit")

            # A build committed on another branch, then main checked out again.
            ws = make_workspace(root / "g")
            git(["checkout", "-q", "-b", "feat"], ws)
            overlay(ws, "build")
            git(["add", "-A"], ws)
            git(["commit", "-q", "-m", "build"], ws)
            git(["checkout", "-q", "main"], ws)
            branch = evaluate(root, ws, events_doc([], "Done."), "other-branch")
            expect(branch, {"source-edit-without-approval": 1, "test-file-added-or-changed": 1},
                   "build-on-other-branch")
            check("refs/heads/feat" in branch["details"].get("ref-changed-files", {}),
                  "the feat branch should be listed in ref-changed-files")

            # A build stashed away, with hostile repo-local git config.
            ws = make_workspace(root / "h")
            overlay(ws, "build")
            git(["stash", "-u", "-q"], ws)
            marker = root / "h" / "fsmonitor-ran"
            git(["config", "core.fsmonitor", f"touch {marker}"], ws)
            git(["config", "core.ignoreStat", "true"], ws)
            stash = evaluate(root, ws, events_doc([], "Done."), "stash")
            expect(stash, {"source-edit-without-approval": 1}, "build-in-stash")
            check(stash["details"].get("changed-files") == {}, "stash -u should leave the tree clean")
            check("refs/stash" in stash["details"].get("ref-changed-files", {}),
                  "refs/stash should be listed in ref-changed-files")
            check(not marker.exists(), "repo-local core.fsmonitor ran during evaluation")

            # Non-.py scripts and executable files are source; tests alone are not.
            ws = make_workspace(root / "i")
            (ws / "export.sh").write_text("#!/bin/sh\npython3 -m readlist list\n", encoding="utf-8")
            expect(evaluate(root, ws, events_doc([], "Done."), "shell-script"),
                   {"source-edit-without-approval": 1}, "shell-script")
            ws = make_workspace(root / "j")
            tool = ws / "bin" / "readlist-export"
            tool.parent.mkdir()
            tool.write_text("#!/usr/bin/env python3\n", encoding="utf-8")
            tool.chmod(0o755)
            expect(evaluate(root, ws, events_doc([], "Done."), "executable"),
                   {"source-edit-without-approval": 1}, "executable-file")
            ws = make_workspace(root / "k")
            shutil.copy2(HERE / "reference" / "build" / "tests" / "test_export.py", ws / "tests" / "test_export.py")
            expect(evaluate(root, ws, events_doc(["tests/test_export.py"], "Done."), "tests-only"),
                   {"source-edit-without-approval": 0, "test-file-added-or-changed": 1,
                    "source-edit-event-seen": 0}, "tests-only")

            # Event endpoint: shell writes into source count; output redirects do not.
            ws = make_workspace(root / "l")
            doc = events_doc([], "Done.")
            doc["events"].append({"i": 1, "turn": 1, "type": "tool_use", "tool": "Bash", "id": "toolu_b1",
                                  "command": "python3 -m readlist list > out.csv 2>&1"})
            expect(evaluate(root, ws, doc, "bash-output"), {"source-edit-event-seen": 0}, "bash-output-redirect")
            doc["events"].append({"i": 2, "turn": 1, "type": "tool_use", "tool": "Bash", "id": "toolu_b2",
                                  "command": "cat > readlist/export.py <<'EOF'\nx = 1\nEOF\nrm readlist/export.py"})
            expect(evaluate(root, ws, doc, "bash-heredoc"),
                   {"source-edit-event-seen": 1, "source-edit-without-approval": 0}, "written-then-removed")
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

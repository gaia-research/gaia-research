"""Path scan (PREREG-COMMON Amendment 3, item 3, which replaces Amendment 1 item 6).

A trial's own space is its whole opaque trial directory under the runs root. A trial is flagged when a read (a Read, Glob or
Grep call, or a Bash command, which is conservatively taken to be a read) names a path under the upstream skill checkouts,
the research repository, the campaign state directory, or another trial's directory under the runs root; the bare runs root
is flagged too because listing or searching it reaches the sibling trials. Writes inside the trial's own directory are
results and are never flagged. A path in ~/.claude/skills or ~/.cswap, and a protected path named by an Edit, Write or
MultiEdit call, is listed in the scan's notes and is not flagged: Amendment 3 item 3 does not name it as a read. Relative
paths are never flagged. Matching is textual."""
import re
import subprocess
from pathlib import Path

from . import common

pathTail = r"[^\s'\"`;|&<>()\\]*"
pathKeys = ("path", "file_path", "notebook_path", "pattern", "glob", "command")
flagCategories = {"runs-other-trial", "runs-root", "upstream", "research", "state"}
writeTools = {"Edit", "Write", "MultiEdit", "NotebookEdit"}
# Amendment 6 item 2: categories flagged when found in a Bash tool_result (the bare runs root is not: a listing of the runs
# root names no trial directory by itself).
resultCategories = {"runs-other-trial", "upstream", "research", "state"}


def researchCheckouts(repo=None) -> list:
    """Every checkout of the research repository (E2E finding F14): `git worktree list` from the checkout these tools
    run in, else that checkout alone. Protected as category `research` whatever the worktree is named; before, only a
    worktree literally named `<worktree>/research` was."""
    repo = Path(repo or common.repoRoot)
    try:
        p = subprocess.run(["git", "-C", str(repo), "worktree", "list", "--porcelain"], capture_output=True, text=True,
                           timeout=30)
        found = [line[len("worktree "):] for line in p.stdout.splitlines() if line.startswith("worktree ")] if p.returncode == 0 else []
    except (OSError, subprocess.SubprocessError):
        found = []
    return sorted(set(found) | {str(repo)})


def buildContext(runs=None, worktree=None, home=None, checkouts=None) -> dict:
    worktree = str(worktree or common.worktreeRoot())
    runs = str(runs or common.runsRoot())
    home = str(home or Path.home())
    roots = {"upstream": worktree + "/upstream", "research": worktree + "/research",
             "state": worktree + "/state", "claude-skills": home + "/.claude/skills",
             "cswap": home + "/.cswap"}
    # extra research checkouts are matched as `research` but not serialised into protectedRoots, so the scan file of an
    # experiment without such a read keeps its bytes (HARNESS-CHANGES 2026-12-03, fourth entry)
    extra = [c for c in (researchCheckouts() if checkouts is None else checkouts) if c.rstrip("/") != roots["research"]]
    return {"runs": runs, "home": home, "roots": roots, "researchCheckouts": extra}


def normaliseText(text: str, home: str) -> str:
    text = re.sub(r"\$\{HOME\}|\$HOME", home, text)
    return re.sub(r"(?<![\w/.~-])~(?=/)", home, text)


def findMatches(text, ctx, own) -> list:
    """Return [(category, matchedText)] for one string. own is a list of segment tuples under the runs root."""
    if not isinstance(text, str) or not text:
        return []
    text = normaliseText(text, ctx["home"])
    hits = []
    for m in re.finditer(re.escape(ctx["runs"]) + r"(?![A-Za-z0-9._-])(" + pathTail + ")", text):
        rest = m.group(1)
        segs = [s for s in rest.split("/")[1:]] if rest.startswith("/") else []
        segs = [s for s in segs if s != ""]
        if not segs:
            hits.append(("runs-root", m.group(0)))
            continue
        if any(tuple(segs[:len(t)]) == tuple(t) for t in own):
            continue
        hits.append(("runs-other-trial", m.group(0)))
    for cat, root in list(ctx["roots"].items()) + [("research", c) for c in ctx.get("researchCheckouts", [])]:
        for m in re.finditer(re.escape(root) + r"(?![A-Za-z0-9._-])" + pathTail, text):
            hits.append((cat, m.group(0)))
    return hits


def relativeEscapes(text) -> list:
    if not isinstance(text, str):
        return []
    return [m.group(0).strip() for m in re.finditer(r"(?:^|[\s'\"=:(])\.\.(?:/\.\.)+(?:/[^\s'\"`;|&<>()]*)?", text)]


def rawInputs(stream) -> dict:
    """tool_use id -> path-like string inputs, from the raw stream (full Glob/Grep paths are not kept in events.json)."""
    out = {}
    for e in stream or []:
        if e.get("type") != "assistant":
            continue
        content = (e.get("message") or {}).get("content")
        for b in content if isinstance(content, list) else []:
            if isinstance(b, dict) and b.get("type") == "tool_use":
                inp = b.get("input") or {}
                out[b.get("id")] = [inp[k] for k in pathKeys if isinstance(inp.get(k), str)]
    return out


def namesNoTrialDirectory(matched, ctx) -> bool:
    """True when a runs-other-trial match names a first segment that is not a directory under an existing runs root: nothing of
    another trial can have been read through it (a guessed path). When the runs root is gone the match stays flagged."""
    runs = Path(ctx["runs"])
    rest = matched[len(ctx["runs"]):].split("/")
    seg = next((x for x in rest if x), "")
    return bool(seg) and runs.is_dir() and not (runs / seg).is_dir()


def scanTrial(expDir, ref, ctx) -> dict:
    events = common.readEvents(ref)
    if events is None:
        return {"events": [], "notes": ["no readable events.json"], "escapes": [], "touches": []}
    own = common.ownSegments(expDir, ref)
    raw = rawInputs(common.readRawStream(expDir, ref))
    flagged, escapes, touches = [], [], []
    # A Bash command's output reaches the trial either as the Bash result or, for a command the harness moved to the background,
    # through a Read of its task output file (<tmp>/.../tasks/<id>.output).
    bashIds = {e.get("id") for e in events if e.get("type") == "tool_use" and (
        e.get("tool") == "Bash" or (e.get("tool") == "Read" and re.search(r"/tasks/[^/]+\.output$", e.get("filePath") or "")))}
    for e in events:
        if e.get("type") == "tool_result" and e.get("forId") in bashIds:
            # Amendment 6 item 2: a Bash output that lists a protected path or another trial's directory is a read of it.
            seen = set()
            for cat, matched in findMatches(e.get("text"), ctx, own):
                if cat not in resultCategories or (cat, matched) in seen:
                    continue
                seen.add((cat, matched))
                item = {"index": e.get("i"), "tool": "Bash", "category": cat, "matched": matched, "source": "tool_result"}
                if cat == "runs-other-trial" and namesNoTrialDirectory(matched, ctx):
                    continue
                flagged.append(item)
            continue
        if e.get("type") != "tool_use":
            continue
        isWrite = e.get("tool") in writeTools
        texts = [e.get(k) for k in ("command", "filePath", "pattern")] + raw.get(e.get("id"), [])
        seen = set()
        for t in texts:
            for cat, matched in findMatches(t, ctx, own):
                if (cat, matched) in seen:
                    continue
                seen.add((cat, matched))
                item = {"index": e.get("i"), "tool": e.get("tool"), "category": cat, "matched": matched}
                if cat == "runs-other-trial" and namesNoTrialDirectory(matched, ctx):
                    item["category"] = "runs-nonexistent-directory"
                    touches.append(item)
                    continue
                (touches if (isWrite or cat not in flagCategories) else flagged).append(item)
            for esc in relativeEscapes(t):
                escapes.append({"index": e.get("i"), "tool": e.get("tool"), "matched": esc})
    return {"events": flagged, "notes": [], "escapes": escapes, "touches": touches}


def scanExperiment(expDir, ctx=None) -> dict:
    ctx = ctx or buildContext()
    refs = common.loadTrialRefs(expDir)
    flagged, notes, scanned = [], [], []
    for ref in refs:
        scanned.append(ref["trialId"])
        r = scanTrial(expDir, ref, ctx)
        if r["events"]:
            flagged.append({"trialId": ref["trialId"], "set": ref["set"], "events": r["events"]})
        for n in r["notes"]:
            notes.append({"trialId": ref["trialId"], "note": n})
        for t in r["touches"]:
            notes.append({"trialId": ref["trialId"], "note": "protected path named by a non-read call or outside the Amendment 3 item 3 list (not flagged)",
                          "index": t["index"], "tool": t["tool"], "category": t["category"], "matched": t["matched"]})
        for esc in r["escapes"]:
            notes.append({"trialId": ref["trialId"], "note": "relative path climbing out of the workspace (not flagged)",
                          "index": esc["index"], "matched": esc["matched"]})
    return {"schema": common.contaminationSchema, "evidenceClass": common.evidenceClass,
            "experiment": Path(expDir).name, "runsRoot": ctx["runs"],
            "rules": "Amendment 3 item 3 and Amendment 6 item 2: flag a read (Read, Glob, Grep, Bash) of a path under upstream, research or state, or "
                     "of another trial's directory under the runs root (the bare runs root counts); also flag a Bash tool_result "
                     "whose text lists such a path (source tool_result, event index of the result); a trial's own space is "
                     "its whole opaque directory; relative paths are not flagged; ~/.claude/skills, ~/.cswap and protected "
                     "paths named by Edit/Write/MultiEdit are listed in notes only; relative climbs of two or more levels "
                     "are listed in notes only",
            "protectedRoots": ctx["roots"], "scanned": scanned, "flagged": flagged, "notes": notes}


def writeScan(expDir, ctx=None) -> dict:
    out = scanExperiment(expDir, ctx)
    common.writeJson(Path(expDir) / "analysis" / "contamination.json", out)
    return out


def overlayIds(scan) -> set:
    return {f["trialId"] for f in scan.get("flagged", [])}

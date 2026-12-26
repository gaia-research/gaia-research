"""Skill activity re-derived from a trial's events (PREREG-COMMON Amendment 3, item 1). Standard library only.

An arm's referenced-name set is every name that appears in the text of the skill directories installed in that arm,
either as a prefixed token (<plugin>:<name>) or as a bare name equal to a sibling directory next to an installed skill's
source directory. A Skill call is classified, with any prefix stripped:
  activation  the stripped name is an installed skill of the arm
  dangling    the stripped name is in the referenced-name set but is not installed (class SKILL_GAP, the trial counts)
  other       anything else (class ENVIRONMENT_CONTAMINATION, the trial does not count)"""
import re
from pathlib import Path

prefixedToken = re.compile(r"(?<![A-Za-z0-9_./:-])[a-z][a-z0-9-]*:([a-z][a-z0-9-]*)(?![A-Za-z0-9_:-])")
maxFileBytes = 2000000


def textFiles(root) -> list:
    """Text of every readable text file under root (a file or a directory); binary files and files over 2 MB are skipped."""
    root = Path(root)
    files = [root] if root.is_file() else sorted(p for p in root.rglob("*") if p.is_file())
    out = []
    for f in files:
        try:
            if f.stat().st_size > maxFileBytes:
                continue
            data = f.read_bytes()
        except OSError:
            continue
        if b"\0" in data[:4096]:
            continue
        out.append(data.decode("utf-8", errors="replace"))
    return out


def siblingNames(source) -> set:
    parent = Path(source).parent
    if not parent.is_dir():
        return set()
    return {d.name for d in parent.iterdir() if d.is_dir() and not d.name.startswith(".")}


def bareToken(name):
    return re.compile(r"(?<![A-Za-z0-9_-])" + re.escape(name) + r"(?![A-Za-z0-9_-])")


def referencedNames(proto, installed) -> dict:
    """{'names': sorted referenced names, 'notes': [...]} for the skills installed in one arm."""
    texts, siblings, notes = [], set(), []
    for name in installed:
        spec = proto.get("skills", {}).get(name) or {}
        src = spec.get("source")
        if not src or not Path(src).exists():
            notes.append("source directory of %s not readable at analysis time (%s)" % (name, src))
            continue
        texts += textFiles(src)
        siblings |= siblingNames(src)
    found = set()
    bare = {s: bareToken(s) for s in siblings}
    for t in texts:
        found |= set(prefixedToken.findall(t))
        for s, rx in bare.items():
            if rx.search(t):
                found.add(s)
    return {"names": sorted(found), "notes": notes}


def armContexts(proto) -> dict:
    """arm id -> {'installed': [...], 'referenced': set, 'notes': [...]}; one read of the skill texts per distinct install set."""
    cache, out = {}, {}
    for arm in proto["arms"]:
        key = tuple(sorted(arm["skills"]))
        if key not in cache:
            cache[key] = referencedNames(proto, key) if key else {"names": [], "notes": []}
        out[arm["id"]] = {"installed": list(arm["skills"]), "referenced": set(cache[key]["names"]), "notes": cache[key]["notes"]}
    return out


def stripPrefix(name) -> str:
    return str(name).strip().rsplit(":", 1)[-1]


def classifyCalls(events, installed, referenced) -> dict:
    """Classify every Skill tool call in an events list. Names are kept as called in 'calls'."""
    out = {"calls": [], "activated": [], "dangling": [], "other": []}
    for e in events or []:
        if e.get("type") != "tool_use" or e.get("tool") != "Skill":
            continue
        called = e.get("skill")
        out["calls"].append(called)
        stripped = stripPrefix(called) if called else ""
        if stripped in installed:
            out["activated"].append(stripped)
        elif stripped and stripped in referenced:
            out["dangling"].append(stripped)
        else:
            out["other"].append(called if called else "(no name)")
    return out

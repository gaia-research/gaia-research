"""Shared helpers for the arbor-lab analysis tools. Standard library only."""
import gzip
import hashlib
import json
import os
import re
from pathlib import Path

evidenceClass = "workstation smoke evidence (B5)"
receiptV2 = "gaia.claude-zero-bench.launch-receipt/v2"
# The record class written from claude-zero-bench launch-receipt/v1 (launcher releases before 7de342d). Receipt v2 withdrew
# it (it overstated isolation; smoke is the top class on this backend); records keep it, reports label it.
legacyCandidateClass = "sandboxed-candidate (claude-zero-bench); B5 qualification pending founder"
classesNote = "as written in each record; smoke is the top class a launcher-made trial carries and B5 is not established"


def classLabel(name) -> str:
    """A record evidence class for a report line: the class itself, the v1 candidate class labelled as such."""
    return name + " [launch receipt v1, earlier launcher release; withdrawn in v2]" if name == legacyCandidateClass else name


def classCounts(classes) -> str:
    return ", ".join("%s %d" % (classLabel(k), v) for k, v in sorted(classes.items()))
labDir = Path(__file__).resolve().parent.parent
repoRoot = labDir.parent.parent  # the gaia-research checkout these tools run from
summarySchema = "gaia-research/arbor-lab/analysis-summary/v1"
contaminationSchema = "gaia-research/arbor-lab/contamination-scan/v1"

# Key names the Arbor contracts reject recursively (case and punctuation insensitive, plural forms included).
bannedKeyBase = ["assessment", "conclusion", "decision", "finding", "interpretation", "outcome", "recommendation",
                 "result", "support", "supportlabel", "verdict", "grade", "level", "prestige", "rank", "star", "tm",
                 "trust", "trustgrade", "trustmagnitude"]
bannedKeys = set(bannedKeyBase) | {k + "s" for k in bannedKeyBase}


def worktreeRoot() -> Path:
    """The directory holding the research checkout and its siblings (lab-runs/, upstream/, state/): ARBOR_LAB_WORKTREE,
    else the checkout's parent (no personal path baked in, E2E finding F10)."""
    return Path(os.environ.get("ARBOR_LAB_WORKTREE", str(repoRoot.parent)))


def runsRoot() -> Path:
    return Path(os.environ.get("ARBOR_LAB_RUNS", str(worktreeRoot() / "lab-runs")))


def instrumentsRoot() -> Path:
    env = os.environ.get("ARBOR_LAB_INSTRUMENTS")
    return Path(env) if env else labDir / "instruments"


def sha256Bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def sha256File(path) -> str:
    return sha256Bytes(Path(path).read_bytes())


def readJson(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))


def dumpJson(obj) -> str:
    return json.dumps(obj, indent=1, sort_keys=True, ensure_ascii=False) + "\n"


def writeJson(path, obj):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(dumpJson(obj), encoding="utf-8")


def writeText(path, text):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(text, encoding="utf-8")


def normaliseKey(key) -> str:
    return re.sub(r"[^a-z0-9]", "", str(key).lower())


def bannedKeyPaths(obj, prefix="") -> list:
    """Paths of every key anywhere in a JSON-like object whose normalised name is in the banned set."""
    found = []
    if isinstance(obj, dict):
        for k, v in obj.items():
            if normaliseKey(k) in bannedKeys:
                found.append(prefix + str(k))
            found.extend(bannedKeyPaths(v, prefix + str(k) + "."))
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            found.extend(bannedKeyPaths(v, prefix + str(i) + "."))
    return found


def loadProtocol(path):
    """The protocol and its experiment directory; a relative skill source is resolved against the repository root, as
    lab/protocol.load does (absolute sources, every historical protocol, are returned unchanged)."""
    p = Path(path).resolve()
    proto = readJson(p)
    for sk in (proto.get("skills") or {}).values():
        src = sk.get("source")
        if isinstance(src, str) and src and not Path(src).is_absolute():
            sk["source"] = str((repoRoot / src).resolve())
    return proto, p.parent


def loadHashes(expDir):
    f = Path(expDir) / "hashes.json"
    return readJson(f) if f.exists() else None


def loadInstrument(proto):
    f = instrumentsRoot() / proto["instrument"] / "instrument.json"
    return readJson(f) if f.exists() else None


def trialDirMap(expDir) -> dict:
    f = Path(expDir) / "trial-dirs.json"
    return readJson(f) if f.exists() else {}


def loadTrialRefs(expDir) -> list:
    """Every trial record of the experiment: {trialId, set, dir, record}. Sorted by trial id."""
    refs = []
    for setName in ("trials", "trials-calib"):
        base = Path(expDir) / setName
        if not base.is_dir():
            continue
        for d in sorted(base.iterdir()):
            rec = d / "record.json"
            if d.is_dir() and rec.exists():
                try:
                    r = readJson(rec)
                except (OSError, json.JSONDecodeError):
                    continue  # a record still being written by a running trial
                refs.append({"trialId": r.get("trialId", d.name), "set": setName, "dir": d, "record": r})
    refs.sort(key=lambda x: (x["trialId"], x["set"]))
    return refs


def ownSegments(expDir, ref) -> list:
    """Run-directory segment tuples that belong to this trial under the runs root.

    Normal layout: <runs>/<opaque>/... with the opaque name from trial-dirs.json (or launch.json). Records made before the
    opaque layout (the committed smoke records) used <runs>/<experiment>/<trialId>/; both fallbacks are accepted."""
    tid = ref["trialId"]
    own = []
    name = trialDirMap(expDir).get(tid)
    if not name and (ref["dir"] / "launch.json").exists():
        name = readJson(ref["dir"] / "launch.json").get("trialDir")
    if name:
        own.append((name,))
    exp = ref["record"].get("experiment")
    if exp:
        own.append((exp, tid))
    own.append((tid,))
    return own


def opaqueName(expDir, ref):
    own = ownSegments(expDir, ref)
    return own[0][0] if own and len(own[0]) == 1 and own[0][0] != ref["trialId"] else None


def readRawStream(expDir, ref):
    """Parsed stream events from <runs>/<opaque>/book/stream.jsonl.gz, or None when that file is not on disk."""
    name = opaqueName(expDir, ref)
    cands = []
    if name:
        cands.append(runsRoot() / name / "book" / "stream.jsonl.gz")
    exp = ref["record"].get("experiment")
    if exp:
        cands.append(runsRoot() / exp / ref["trialId"] / "book" / "stream.jsonl.gz")
    for c in cands:
        if c.exists():
            try:
                with gzip.open(c, "rb") as fh:
                    text = fh.read().decode("utf-8", errors="replace")
            except (OSError, EOFError):
                return None
            out = []
            for line in text.splitlines():
                if line.startswith("{"):
                    try:
                        out.append(json.loads(line))
                    except json.JSONDecodeError:
                        continue
            return out
    return None


def readEvents(ref):
    """The events list of a trial's events.json, or None when the file is missing or unreadable (a trial still running)."""
    f = ref["dir"] / "events.json"
    if not f.exists():
        return None
    try:
        return readJson(f).get("events", [])
    except (OSError, json.JSONDecodeError):
        return None

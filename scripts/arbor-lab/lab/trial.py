"""Run one trial end to end and write its record."""
import gzip
import hashlib
import json
import os
import shutil
import threading
import traceback
from pathlib import Path

from . import classify, evaluate, events as eventsMod, hashing, launch, paths, protocol, record, workspace

COMPACT = ("launch.json", "events.json", "score.json", "final.diff", "record.json")


DIR_LOCK = threading.Lock()


def trialIdFor(experiment, model, arm, tag, k):
    return f"{experiment}__{model}__{arm}__{'calib' if tag == 'calib' else 'r'}{k}"


def recordDir(expDir, tag, trialId) -> Path:
    """Calibration records never share a directory with matrix records."""
    return Path(expDir) / ("trials-calib" if tag == "calib" else "trials") / trialId


def opaqueName(freezeId, trialId) -> str:
    """Directory name under the runs root. Carries no experiment, model, arm or skill name: the agent's cwd is
    visible to it, so the path must not tell it which arm it is in."""
    return hashlib.sha256(f"{freezeId}|{trialId}".encode()).hexdigest()[:12]


def registerDir(expDir, trialId, name):
    """Map trial id -> opaque directory in <expDir>/trial-dirs.json (outside the runs tree)."""
    mp = Path(expDir) / "trial-dirs.json"
    with DIR_LOCK:
        m = paths.readJson(mp) if mp.is_file() else {}
        m[trialId] = name
        tmp = mp.with_suffix(".tmp")
        paths.writeJson(tmp, m)
        os.replace(tmp, mp)


def isComplete(expDir, trialId, freezeId=None, tag="matrix") -> bool:
    """A record is complete unless it is a quota stop or (when freezeId is given) belongs to another freeze."""
    rp = recordDir(expDir, tag, trialId) / "record.json"
    if not rp.is_file():
        return False
    try:
        rec = paths.readJson(rp)
    except (json.JSONDecodeError, OSError):
        return False
    if freezeId is not None and rec.get("freezeId") != freezeId:
        return False
    return rec.get("failureClass") != classify.QUOTA


def foreignFreeze(expDir, trialId, freezeId, tag="matrix"):
    """Return the freezeId of an existing record that belongs to a different freeze, else None."""
    rp = recordDir(expDir, tag, trialId) / "record.json"
    if not rp.is_file():
        return None
    try:
        other = paths.readJson(rp).get("freezeId")
    except (json.JSONDecodeError, OSError):
        return None
    return other if other != freezeId else None


def _quotaFromBook(book):
    """Quota or auth evidence from whatever the failed trial left in book/, or None."""
    try:
        sp, gz = Path(book) / "stream.jsonl", Path(book) / "stream.jsonl.gz"
        if sp.exists():
            stream = eventsMod.readStream(sp)
        elif gz.exists():
            with gzip.open(gz, "rt", encoding="utf-8", errors="replace") as fh:
                stream = [json.loads(x) for x in fh.read().splitlines() if x.startswith("{")]
        else:
            stream = []
        errp = Path(book) / "stderr.txt"
        err = errp.read_text(errors="replace") if errp.exists() else ""
        return classify.quotaEvidence(stream, err, eventsMod.resultEvent(stream))
    except Exception:  # evidence gathering must never mask the original fault
        return None


def _faultRecord(spec, freezeId, posture, gateLabel, why, fclass=classify.HARNESS):
    return {"schema": record.SCHEMA, "trialId": spec["trialId"], "experiment": spec["experiment"], "tag": spec["tag"],
            "model": spec["model"], "modelReported": None, "effort": spec["effort"], "arm": spec["arm"], "skills": [],
            "trigger": spec["trigger"], "freezeId": freezeId, "claudeCodeVersion": None, "startedAt": None,
            "wallSeconds": None, "exitCode": None, "timedOut": False, "numTurns": None,
            "usage": {"input": None, "output": None, "cacheCreation": None, "cacheRead": None}, "listCostUsd": None,
            "listCostNote": record.COST_NOTE, "skillActivations": [], "initSkills": [], "permissionDenials": [],
            "failureClass": fclass, "failureDetail": why[:300], "countsInComparison": False, "endpoints": {},
            "rawStreamSha256": None, "launchPosture": posture, "gate": gateLabel, "evidenceClass": paths.EVIDENCE_CLASS}


def run(spec: dict, proto: dict, expDir, instrDir, meta: dict, freezeId: str, defaults: dict, gateLabel: str,
        runsRoot=None, expectedSkills=None) -> dict:
    """spec: {trialId, experiment, tag, model, arm, effort, trigger}. Returns the record dict.
    expectedSkills: {skill name: dirSha256} from hashes.json; an installed copy that differs is a HARNESS_FAULT."""
    expDir = Path(expDir)
    opaque = opaqueName(freezeId, spec["trialId"])
    trialDir = Path(runsRoot or paths.RUNS_ROOT) / opaque
    if trialDir.exists():
        shutil.rmtree(trialDir)
    registerDir(expDir, spec["trialId"], opaque)
    posture = launch.postureId(defaults)
    try:
        rec = _run(spec, proto, trialDir, instrDir, meta, freezeId, defaults, gateLabel, posture, opaque, expectedSkills)
    except Exception as exc:  # harness bug or setup failure: record it, never lose the trial id
        book = trialDir / "book"
        book.mkdir(parents=True, exist_ok=True)
        why = f"{type(exc).__name__}: {exc}"
        quota = _quotaFromBook(book)  # a quota hit must still stop the run even if later plumbing failed
        rec = _faultRecord(spec, freezeId, posture, gateLabel, f"{why}; {quota}" if quota else why,
                           classify.QUOTA if quota else classify.HARNESS)
        (book / "traceback.txt").write_text(traceback.format_exc())
        paths.writeJson(book / "record.json", rec)
    dest = recordDir(expDir, spec["tag"], spec["trialId"])
    if dest.exists():  # keep the earlier record (for example a quota stop) as evidence
        kept = Path(expDir) / "trials-excluded"
        kept.mkdir(exist_ok=True)
        n = len(list(kept.glob(spec["trialId"] + ".*"))) + 1
        shutil.move(str(dest), str(kept / f"{spec['trialId']}.{n}"))
    dest.mkdir(parents=True)
    for name in COMPACT:
        src = trialDir / "book" / name
        if src.exists():
            shutil.copy2(src, dest / name)
    shutil.rmtree(trialDir / "ws" / ".claude", ignore_errors=True)  # installed skill copies are in record.json by hash
    return rec


def _run(spec, proto, trialDir, instrDir, meta, freezeId, defaults, gateLabel, posture, opaque, expectedSkills):
    arm = protocol.armById(proto, spec["arm"])
    book = trialDir / "book"
    task = (Path(instrDir) / meta.get("taskFile", "task.txt")).read_text(encoding="utf-8")
    if task.count("{{TRIGGER}}") != 1:
        raise RuntimeError(f"task must contain {{{{TRIGGER}}}} exactly once (found {task.count('{{TRIGGER}}')})")
    built = workspace.build(trialDir, instrDir, meta, arm["skills"], proto["skills"])
    for sk in built["skills"]:
        want = (expectedSkills or {}).get(sk["name"])
        if expectedSkills is not None and sk["dirSha256"] != want:
            raise RuntimeError(f"HARNESS_FAULT skill {sk['name']} installed as {sk['dirSha256'][:12]} but the freeze "
                               f"has {str(want)[:12]}: the source changed after freezing")
    ws = trialDir / "ws"
    prompt = task.replace("{{TRIGGER}}", arm["trigger"]).rstrip()
    env, names = launch.buildEnv(trialDir, defaults)
    argv = launch.buildArgv(prompt, spec["model"], spec["effort"], meta["allowedTools"], meta["maxTurns"], defaults)
    try:
        run = launch.run(argv, env, ws, book / "stream.jsonl", book / "stderr.txt", meta["timeoutSeconds"])
    finally:  # written after the run so the agent cannot read arm or skill names from book/ while it works
        paths.writeJson(book / "launch.json", {
            "schema": "gaia-research/arbor-lab/launch/v1", "trialId": spec["trialId"], "trialDir": opaque, "argv": argv,
            "cwd": "ws", "envNamesSet": names["set"], "envNamesInherited": names["inherited"],
            "envNamesRemoved": names["removed"], "launchPosture": posture, "launchDefaults": defaults,
            "claudeBinary": paths.CLAUDE_BIN, "model": spec["model"], "effort": spec["effort"],
            "timeoutSeconds": meta["timeoutSeconds"], "skills": built["skills"], "freezeId": freezeId,
            "evidenceClass": paths.EVIDENCE_CLASS, "knownLeaks": paths.KNOWN_LEAKS,
            "note": "environment variable values are never recorded, only names"})
    stream = eventsMod.readStream(book / "stream.jsonl")
    init, res = eventsMod.initEvent(stream), eventsMod.resultEvent(stream)
    events = eventsMod.normalize(stream, prompt, ws)
    paths.writeJson(book / "events.json", events)
    (book / "final.diff").write_text(workspace.finalDiff(ws, trialDir), encoding="utf-8")
    origin = trialDir / "origin.git" if meta.get("needsOrigin") else ""
    shimLog = book / "shim.log" if (Path(instrDir) / "shims").is_dir() else ""
    score = evaluate.run(instrDir, ws, book / "events.json", origin, shimLog, book / "score.json")
    stderrText = (book / "stderr.txt").read_text(errors="replace")
    fclass, detail = classify.classify(stream, events, res, stderrText, run["timedOut"], arm["skills"],
                                       score.get("evaluatorError"))
    rawSha = hashing.sha256File(book / "stream.jsonl")
    with open(book / "stream.jsonl", "rb") as src, gzip.open(book / "stream.jsonl.gz", "wb") as dst:
        shutil.copyfileobj(src, dst)
    (book / "stream.jsonl").unlink()
    rec = record.build(trialId=spec["trialId"], experiment=spec["experiment"], tag=spec["tag"], model=spec["model"],
                       effort=spec["effort"], arm=spec["arm"], trigger=arm["trigger"], freezeId=freezeId,
                       posture=posture, gate=gateLabel, installed=built["skills"], init=init, res=res, run=run,
                       events=events, score=score, failureClass=fclass, failureDetail=detail, rawSha=rawSha,
                       endpoints=score.get("endpoints") or {})
    paths.writeJson(book / "record.json", rec)
    return rec

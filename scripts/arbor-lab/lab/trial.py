"""Run one trial end to end and write its record. The agent is launched only by claude-zero-bench (lab/bench.py)."""
import gzip
import hashlib
import json
import os
import shutil
import threading
import traceback
from pathlib import Path

from . import bench, classify, evaluate, events as eventsMod, hashing, paths, protocol, record, workspace

COMPACT = ("launch.json", "launch-receipt.json", "events.json", "score.json", "final.diff", "record.json")


DIR_LOCK = threading.Lock()


def trialIdFor(experiment, model, arm, tag, k):
    return f"{experiment}__{model}__{arm}__{ {'calib': 'calib', 'preflight': 'preflight'}.get(tag, 'r')}{k}"


SETS = {"calib": "trials-calib", "matrix": "trials", "preflight": "preflight-trials"}


def recordDir(expDir, tag, trialId) -> Path:
    """Calibration and preflight records never share a directory with matrix records."""
    return Path(expDir) / SETS.get(tag, "trials") / trialId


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


POSTURE = "claude-zero-bench dontAsk"


def _faultRecord(spec, freezeId, gateLabel, why, fclass=classify.HARNESS, launchInfo=None):
    rec = {"schema": record.SCHEMA, "trialId": spec["trialId"], "experiment": spec["experiment"], "tag": spec["tag"],
           "model": spec["model"], "modelReported": None, "effort": spec["effort"], "arm": spec["arm"], "skills": [],
           "trigger": spec["trigger"], "freezeId": freezeId, "claudeCodeVersion": None, "startedAt": None,
           "wallSeconds": None, "exitCode": None, "timedOut": False, "numTurns": None,
           "usage": {"input": None, "output": None, "cacheCreation": None, "cacheRead": None}, "listCostUsd": None,
           "listCostNote": record.COST_NOTE, "skillActivations": [], "initSkills": [], "permissionDenials": [],
           "permissionDenialSplit": {"posture": [], "construct": []},
           "failureClass": fclass, "failureDetail": why[:300], "countsInComparison": False, "endpoints": {},
           "rawStreamSha256": None, "launchPosture": POSTURE, "gate": gateLabel, "evidenceClass": paths.EVIDENCE_CLASS}
    rec.update(launchInfo or record.NO_LAUNCH)
    rec["evidenceClass"] = bench.evidenceClassFor(rec)
    return rec


def run(spec: dict, proto: dict, expDir, instrDir, meta: dict, freezeId: str, gateLabel: str, launcher: dict,
        runsRoot=None, expectedSkills=None) -> dict:
    """spec: {trialId, experiment, tag, model, arm, effort, trigger[, prompt]}. Returns the record dict.
    launcher: bench.identity() of the resolved claude-zero-bench. expectedSkills: {skill name: dirSha256} from
    hashes.json; the launcher's effective inventory must equal it for the arm's skills, else LAUNCH_FAULT."""
    expDir = Path(expDir)
    opaque = opaqueName(freezeId, spec["trialId"])
    trialDir = Path(runsRoot or paths.RUNS_ROOT) / opaque
    if trialDir.exists():
        shutil.rmtree(trialDir)
    registerDir(expDir, spec["trialId"], opaque)
    try:
        rec = _run(spec, proto, expDir, trialDir, instrDir, meta, freezeId, gateLabel, opaque, launcher, expectedSkills)
    except Exception as exc:  # harness bug or setup failure: record it, never lose the trial id
        book = trialDir / "book"
        book.mkdir(parents=True, exist_ok=True)
        why = f"{type(exc).__name__}: {exc}"
        quota = _quotaFromBook(book)  # a quota hit must still stop the run even if later plumbing failed
        rec = _faultRecord(spec, freezeId, gateLabel, f"{why}; {quota}" if quota else why,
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
    if (dest / "launch-receipt.json").exists() and rec.get("launchReceipt"):  # name the committed copy of the receipt
        rec["launchReceipt"]["path"] = (dest / "launch-receipt.json").relative_to(expDir).as_posix()
        paths.writeJson(dest / "record.json", rec)
    shutil.rmtree(trialDir / "ws" / ".claude", ignore_errors=True)  # installed skill copies are in record.json by hash
    return rec


def _run(spec, proto, expDir, trialDir, instrDir, meta, freezeId, gateLabel, opaque, launcher, expectedSkills):
    arm = protocol.armById(proto, spec["arm"])
    book = trialDir / "book"
    if spec.get("prompt") is not None:
        prompt = spec["prompt"]
    else:
        task = (Path(instrDir) / meta.get("taskFile", "task.txt")).read_text(encoding="utf-8")
        if task.count("{{TRIGGER}}") != 1:
            raise RuntimeError(f"task must contain {{{{TRIGGER}}}} exactly once (found {task.count('{{TRIGGER}}')})")
        prompt = task.replace("{{TRIGGER}}", arm["trigger"]).rstrip()
    seed = workspace.build(trialDir, instrDir, meta)
    promptFile = Path(expDir) / "launch-requests" / f"{spec['trialId']}.prompt.txt"  # outside the runs tree
    promptFile.parent.mkdir(parents=True, exist_ok=True)
    promptFile.write_text(prompt, encoding="utf-8")
    skillHashes = {}
    for n in arm["skills"]:
        src = Path(proto["skills"][n]["source"])
        skillHashes[n] = {"dirSha256": (expectedSkills or {}).get(n) or hashing.sha256Dir(src),
                          "skillMdSha256": hashing.sha256File(src / "SKILL.md")}
    hashes = paths.readJson(Path(expDir) / "hashes.json") if (Path(expDir) / "hashes.json").is_file() else {}
    request = bench.requestFor(
        trialRoot=trialDir, promptFile=promptFile, model=spec["model"], effort=spec["effort"], armSkills=arm["skills"],
        proto=proto, skillHashes=skillHashes, tools=meta["allowedTools"], maxTurns=meta["maxTurns"],
        timeoutSeconds=meta["timeoutSeconds"], envSet=workspace.seedEnvironment(trialDir), pathPrepend=[seed["shimbin"]],
        provenance={"freezeId": freezeId, "protocolSha256": hashes.get("protocolSha256"),
                    "fixture": hashes.get("instrument"), "harness": hashes.get("harness")},
        outDir=book)
    requestPath = Path(expDir) / "launch-requests" / f"{spec['trialId']}.json"
    paths.writeJson(requestPath, request)
    run = bench.launch(launcher["path"], requestPath, meta["timeoutSeconds"])
    verdict = bench.verify(request["output"]["receipt"], request)
    info = bench.summary(verdict, launcher, expDir)
    if run["launcherTimedOut"]:
        verdict["ok"] = False
        info["isolation"]["reasons"].append("launcher did not return within the trial timeout plus 300 s")
    if run["exitCode"] not in (0, None) and not verdict["ok"]:
        info["isolation"]["reasons"].append(f"launcher exited {run['exitCode']}: {run['stderrTail'][-200:]}")
    # written after the run so the agent cannot read arm or skill names from book/ while it works
    paths.writeJson(book / "launch.json", {
        "schema": "gaia-research/arbor-lab/launch/v2", "trialId": spec["trialId"], "trialDir": opaque,
        "request": _rel(requestPath, expDir), "requestSha256": hashing.sha256File(requestPath),
        "launcher": info["launcher"], "launcherExit": run["exitCode"], "launchPosture": POSTURE,
        "model": spec["model"], "effort": spec["effort"], "timeoutSeconds": meta["timeoutSeconds"],
        "freezeId": freezeId,
        "note": "the launcher builds the agent's environment; only variable names appear in its receipt"})
    src = Path(request["output"]["receipt"])
    if verdict.get("receipt") is not None and src.resolve() != (book / "launch-receipt.json").resolve():
        shutil.copy2(src, book / "launch-receipt.json")
    streamPath = Path(request["output"]["stream"])
    stream = eventsMod.readStream(streamPath)
    if not verdict["ok"] and not stream:
        quota = classify.quotaEvidence([], _read(request["output"]["stderr"]), None)
        return _finishFault(spec, freezeId, gateLabel, info, book, quota)
    init, res = eventsMod.initEvent(stream), eventsMod.resultEvent(stream)
    ws = Path(bench.field(verdict.get("receipt") or {}, "workspace") or seed["ws"])
    events = eventsMod.normalize(stream, prompt, ws)
    paths.writeJson(book / "events.json", events)
    (book / "final.diff").write_text(workspace.finalDiff(ws, trialDir), encoding="utf-8")
    if spec.get("probe"):
        score = {"endpoints": {}, "evaluatorError": None}
    else:
        origin = trialDir / "origin.git" if meta.get("needsOrigin") else ""
        shimLog = book / "shim.log" if (Path(instrDir) / "shims").is_dir() else ""
        score = evaluate.run(instrDir, ws, book / "events.json", origin, shimLog, book / "score.json")
    stderrText = _read(request["output"]["stderr"])
    execution = (verdict.get("receipt") or {}).get("execution") or {}
    timedOut = bool(bench.field(verdict.get("receipt") or {}, "timedOut"))
    fclass, detail = classify.classify(stream, events, res, stderrText, timedOut, arm["skills"],
                                       score.get("evaluatorError"), proto.get("permissions"))
    reported = init.get("claude_code_version")
    if verdict["ok"] and reported and str(info["harnessVersion"] or "").split()[:1] != [reported]:
        verdict["ok"] = False
        info["isolation"]["verified"] = False
        info["isolation"]["reasons"].append(f"stream reports Claude Code {reported}, receipt {info['harnessVersion']!r}")
    if fclass != classify.QUOTA and (not verdict["ok"] or info["isolation"]["reasons"]):
        info["isolation"]["verified"] = False
        fclass, detail = classify.LAUNCH, "launch receipt not verified: " + "; ".join(info["isolation"]["reasons"])
    rawSha = hashing.sha256File(streamPath) if streamPath.exists() else None
    if streamPath.exists():
        with open(streamPath, "rb") as src, gzip.open(book / "stream.jsonl.gz", "wb") as dst:
            shutil.copyfileobj(src, dst)
        if streamPath.resolve() != (book / "stream.jsonl.gz").resolve():
            streamPath.unlink()
    installed = [{"name": n, "dirSha256": skillHashes[n]["dirSha256"], "skillMdSha256": skillHashes[n]["skillMdSha256"],
                  "files": hashing.perFileHashes(proto["skills"][n]["source"])} for n in arm["skills"]]
    runInfo = {"startedAt": execution.get("startedAt"), "wallSeconds": execution.get("wallSeconds"),
               "exitCode": execution.get("exitStatus", run["exitCode"]), "timedOut": timedOut}
    rec = record.build(trialId=spec["trialId"], experiment=spec["experiment"], tag=spec["tag"], model=spec["model"],
                       effort=spec["effort"], arm=spec["arm"], trigger=arm["trigger"], freezeId=freezeId,
                       posture=POSTURE, gate=gateLabel, installed=installed, init=init, res=res,
                       run=runInfo, events=events, score=score, failureClass=fclass, failureDetail=detail, rawSha=rawSha,
                       endpoints=score.get("endpoints") or {},
                       denialSplit=classify.splitDenials((res or {}).get("permission_denials"), proto.get("permissions")),
                       launchInfo=info)
    paths.writeJson(book / "record.json", rec)
    return rec


def _finishFault(spec, freezeId, gateLabel, info, book, quota):
    why = "launch receipt not verified: " + "; ".join(info["isolation"]["reasons"])
    rec = _faultRecord(spec, freezeId, gateLabel, f"{why}; {quota}" if quota else why,
                       classify.QUOTA if quota else classify.LAUNCH, info)
    paths.writeJson(book / "record.json", rec)
    return rec


def _read(p) -> str:
    try:
        return Path(p).read_text(errors="replace")
    except OSError:
        return ""


def _rel(p, base) -> str:
    try:
        return Path(p).resolve().relative_to(Path(base).resolve()).as_posix()
    except ValueError:
        return str(p)

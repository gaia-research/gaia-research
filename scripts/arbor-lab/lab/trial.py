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
    return rec.get("failureClass") not in classify.STOPS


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


POSTURE = "claude-zero-bench dontAsk-allowlist"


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
        runsRoot=None, expectedSkills=None, launchArgs=()) -> dict:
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
        rec = _run(spec, proto, expDir, trialDir, instrDir, meta, freezeId, gateLabel, opaque, launcher, expectedSkills, launchArgs)
    except Exception as exc:  # harness bug or setup failure: record it, never lose the trial id
        book = trialDir / "book"
        book.mkdir(parents=True, exist_ok=True)
        why = f"{type(exc).__name__}: {exc}"
        quota = _quotaFromBook(book)  # a quota hit must still stop the run even if later plumbing failed
        rec = _faultRecord(spec, freezeId, gateLabel, f"{why}; {quota}" if quota else why,
                           classify.QUOTA if quota else classify.HARNESS)
        (book / "traceback.txt").write_text(traceback.format_exc())
        paths.writeJson(book / "record.json", rec)
    st = proto.get("study") or {}
    if st.get("kind") == "qualification":  # E2E F3: the record says it is qualification-only, about no registry skill
        rec["study"] = {"kind": "qualification", "subject": st.get("subject")}
        paths.writeJson(trialDir / "book" / "record.json", rec)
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
    return rec


def _run(spec, proto, expDir, trialDir, instrDir, meta, freezeId, gateLabel, opaque, launcher, expectedSkills,
         launchArgs=()):
    """<runs>/<opaque>/: seed/ (handed to the launcher, copied by it), trials/ (the launcher's trialRoot; it creates one
    random-named trial directory and a sibling .out/ with its artifacts and receipt), book/ (arbor-lab's own files,
    written after the launch)."""
    arm = protocol.armById(proto, spec["arm"])
    book = trialDir / "book"
    reqDir = Path(expDir) / "launch-requests"  # outside the runs tree: the agent never sees arm or skill names
    reqDir.mkdir(parents=True, exist_ok=True)
    templateFile = triggerFile = None
    if spec.get("prompt") is not None:  # a preflight probe: its own prompt, no template (it never enters a contrast)
        prompt = spec["prompt"]
    else:
        # The frozen task is the prompt template, declared to the launcher with this arm's trigger (launcher 7de342d): it
        # verifies byte for byte that the prompt is the template with the trigger at {{TRIGGER}} and keys the contrast on
        # the template, so every arm of one freeze shares contrast.keySha256. The prompt is exactly that composition.
        taskBytes = (Path(instrDir) / meta.get("taskFile", "task.txt")).read_bytes()
        task = taskBytes.decode("utf-8")
        if task.count(bench.PLACEHOLDER) != 1:
            raise RuntimeError(f"task must contain {{{{TRIGGER}}}} exactly once (found {task.count(bench.PLACEHOLDER)})")
        if bench.PLACEHOLDER in arm["trigger"]:
            raise RuntimeError("an arm trigger may not contain {{TRIGGER}}")
        prompt = task.replace(bench.PLACEHOLDER, arm["trigger"])
        templateFile = reqDir / f"{opaque}.template.txt"  # opaque names: nothing the launcher reads names the arm
        templateFile.write_bytes(taskBytes)
        if arm["trigger"]:
            triggerFile = reqDir / f"{opaque}.trigger.txt"
            triggerFile.write_text(arm["trigger"], encoding="utf-8")
    seed = workspace.build(trialDir / "seed", instrDir, meta, harnessDir=trialDir)
    promptFile = reqDir / f"{opaque}.prompt.txt"
    promptFile.write_text(prompt, encoding="utf-8")
    trialRoot = trialDir / "trials"
    trialRoot.mkdir(parents=True, exist_ok=True)
    skillHashes = {}
    for n in arm["skills"]:
        src = Path(proto["skills"][n]["source"])
        mine = hashing.sha256Dir(src)
        if expectedSkills is not None and expectedSkills.get(n) != mine:
            raise RuntimeError(f"skill {n} source hashes to {mine[:12]} but the freeze has {str(expectedSkills.get(n))[:12]}: "
                               "the source changed after freezing")
        skillHashes[n] = {"dirSha256": mine, "treeV1": hashing.treeV1(src), "skillMdSha256": hashing.sha256File(src / "SKILL.md")}
    hashes = paths.readJson(Path(expDir) / "hashes.json") if (Path(expDir) / "hashes.json").is_file() else {}
    fixtureSha = hashing.sha256Bytes(json.dumps(hashes.get("instrument") or {}, sort_keys=True).encode())
    spec_ = bench.specFor(
        label=f"{spec['experiment']}/{spec['arm']}/{spec['trialId']}", arm=arm, proto=proto, model=spec["model"],
        effort=spec["effort"], tools=meta["allowedTools"], maxTurns=meta["maxTurns"], timeoutSeconds=meta["timeoutSeconds"],
        promptFile=promptFile, templateFile=templateFile, triggerFile=triggerFile, seedDir=seed["seed"], trialRoot=trialRoot,
        skillTreeHashes={n: h["treeV1"] for n, h in skillHashes.items()},
        fixture={"id": proto["instrument"], "sha256": fixtureSha},
        protocolRef={"id": proto["experiment"], "sha256": hashes.get("protocolSha256") or hashing.sha256Bytes(b"")})
    specPath = reqDir / f"{spec['trialId']}.json"
    paths.writeJson(specPath, spec_, checkBanned=False)
    ledger = bench.ledgerFor(proto, expDir)
    run = bench.launch(launcher["path"], specPath, meta["timeoutSeconds"], launchArgs, ledger=ledger)
    receiptPath = bench.locateReceipt(trialRoot, run["stdoutTail"])
    verdict = bench.verify(receiptPath, spec_, trialRoot, launcher=launcher["path"], ledger=ledger)
    if run["launcherTimedOut"]:
        verdict["ok"] = False
        verdict["reasons"].append("launcher did not return within the trial timeout plus 600 s")
    if run["exitCode"] not in (0, None) and not verdict["ok"]:
        verdict["reasons"].append(f"launcher exited {run['exitCode']}: {run['stderrTail'][-200:]}")
    book.mkdir(parents=True, exist_ok=True)
    stopClass = classify.refusalStop(verdict.get("refusalCode"))
    if stopClass:  # E2E F2: the environment cannot run trials at all; stop the batch, do not log one more launch fault
        if verdict.get("receipt") is not None:
            shutil.copy2(receiptPath, book / "launch-receipt.json")
        info = bench.summary(verdict, launcher, expDir)
        rec = _faultRecord(spec, freezeId, gateLabel, f"launcher refused {verdict['refusalCode']}: "
                           f"{classify.REFUSAL_HINT[stopClass]}", stopClass, info)
        paths.writeJson(book / "record.json", rec)
        return rec
    if verdict.get("receipt") is not None:
        shutil.copy2(receiptPath, book / "launch-receipt.json")
    info = bench.summary(verdict, launcher, expDir)
    receipt = verdict.get("receipt") or {}
    tdir = Path(bench.get(receipt, "trial", "dir") or trialRoot / "missing")
    paths.writeJson(book / "launch.json", {
        "schema": "gaia-research/arbor-lab/launch/v2", "trialId": spec["trialId"], "trialDir": opaque,
        "launcherTrialDir": _rel(tdir, trialDir), "spec": _rel(specPath, expDir), "specSha256": hashing.sha256File(specPath),
        "launcher": info["launcher"], "launcherExit": run["exitCode"], "launchPosture": POSTURE,
        "model": spec["model"], "effort": spec["effort"], "timeoutSeconds": meta["timeoutSeconds"], "freezeId": freezeId,
        "note": "the launcher builds the agent's environment; its receipt names variables, never values"})
    streamPath = bench.artifactPath(receipt, "stream") if receipt else None
    stream = eventsMod.readStream(streamPath) if streamPath else []
    stderrPath = bench.artifactPath(receipt, "stderr") if receipt else None
    stderrText = _read(stderrPath) if stderrPath else run["stderrTail"]
    if not stream:
        quota = classify.quotaEvidence([], stderrText, None)
        if verdict["ok"]:
            verdict["ok"] = False
            info["isolation"]["verified"] = False
            info["isolation"]["reasons"].append("the launch receipt names a stream with no events")
        return _finishFault(spec, freezeId, gateLabel, info, book, quota)
    init, res = eventsMod.initEvent(stream), eventsMod.resultEvent(stream)
    ws = Path(bench.get(receipt, "trial", "cwd"))
    events = bench.localizeSkillNames(eventsMod.normalize(stream, prompt, ws), bench.localNames(receipt, arm["skills"]))
    paths.writeJson(book / "events.json", events)
    (book / "final.diff").write_text(workspace.finalDiff(ws, trialDir), encoding="utf-8")
    if spec.get("probe"):
        score = {"endpoints": {}, "evaluatorError": None}
    else:
        origin = tdir / "origin.git" if meta.get("needsOrigin") else ""
        shimLog = tdir / "logs" / "shim.log" if (Path(instrDir) / "shims").is_dir() else ""
        score = evaluate.run(instrDir, ws, book / "events.json", origin, shimLog, book / "score.json")
    timedOut = bool(verdict.get("timedOut"))
    fclass, detail = classify.classify(stream, events, res, stderrText, timedOut, arm["skills"],
                                       score.get("evaluatorError"), proto.get("permissions"))
    reported = init.get("claude_code_version")
    recorded = bench.get(receipt, "harness", "initVersion") or str(info["harnessVersion"] or "").split(" ")[0]
    if verdict["ok"] and reported and recorded != reported:
        info["isolation"]["reasons"].append(f"stream reports Claude Code {reported}, receipt {recorded!r}")
    if fclass not in classify.STOPS and (not verdict["ok"] or info["isolation"]["reasons"]):
        info["isolation"]["verified"] = False
        info["isolation"]["status"] = "not verified"
        fclass, detail = classify.LAUNCH, "launch receipt not verified: " + "; ".join(info["isolation"]["reasons"])
    rawSha = hashing.sha256File(streamPath)
    with open(streamPath, "rb") as src, gzip.open(book / "stream.jsonl.gz", "wb") as dst:
        shutil.copyfileobj(src, dst)
    installed = [{"name": n, "dirSha256": skillHashes[n]["dirSha256"], "treeV1": skillHashes[n]["treeV1"],
                  "skillMdSha256": skillHashes[n]["skillMdSha256"],
                  "files": hashing.perFileHashes(proto["skills"][n]["source"])} for n in arm["skills"]]
    execution = receipt.get("execution") or {}
    runInfo = {"startedAt": execution.get("startedAt"), "wallSeconds": execution.get("wallSeconds"),
               "exitCode": execution.get("exitCode"), "timedOut": timedOut}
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

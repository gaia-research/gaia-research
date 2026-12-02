"""Shared batch machinery for lab-calibrate and lab-run: run order, resumability, STOP file, concurrency."""
import hashlib
import random
import shutil
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

from . import classify, freeze, launch, paths, protocol, trial


def orderEntries(experiment, freezeId, models, arms, repeats, tag="matrix") -> list:
    """Deterministic interleaving: per (repeat, model) block the arm order is shuffled with a seed from the freezeId.
    The seed depends only on (freezeId, model, repeat), so raising --repeats later never reorders earlier blocks."""
    entries = []
    for r in range(1, repeats + 1):
        for model in models:
            seed = int(hashlib.sha256(f"{freezeId}|{model}|{r}".encode()).hexdigest()[:16], 16)
            order = list(arms)
            random.Random(seed).shuffle(order)
            for arm in order:
                entries.append({"trialId": trial.trialIdFor(experiment, model, arm, tag, r), "model": model,
                                "arm": arm, "repeat": r, "tag": tag})
    return entries


def stopFile(expDir) -> Path:
    return Path(expDir) / "STOP"


class Context:
    def __init__(self, protoPath, instrumentsRoot=None, runsRoot=None):
        self.protoPath = Path(protoPath).resolve()
        self.expDir = self.protoPath.parent
        self.instrumentsRoot = instrumentsRoot
        self.runsRoot = runsRoot
        self.freezeId = freeze.verify(self.protoPath, instrumentsRoot)
        stored = paths.readJson(self.expDir / "hashes.json")
        self.expectedSkills = {n: v["dirSha256"] for n, v in stored["skills"].items()}
        self.proto = protocol.load(self.protoPath)
        self.instrDir = protocol.instrumentDir(self.proto, instrumentsRoot)
        self.meta = paths.readJson(self.instrDir / "instrument.json")
        self.defaults = launch.loadDefaults()


def archiveStale(expDir, tid, tag, oldFreezeId) -> Path:
    """Move a record made under another freeze to trials-stale/<oldFreezeId12>/<trial id>; it must never be reused."""
    dest = Path(expDir) / "trials-stale" / oldFreezeId[:12] / tid
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(trial.recordDir(expDir, tag, tid)), str(dest))
    return dest


def execute(ctx: Context, entries: list, gateLabelFor, concurrency=1, rerunFaults=False, log=print) -> list:
    """Run the entries that lack a complete record for the CURRENT freeze. Stops launching after the first QUOTA_OR_AUTH
    or the first time the freeze no longer matches the disk."""
    stop = threading.Event()
    lock = threading.Lock()
    done = []
    todo = []
    for e in entries:
        tid, tag = e["trialId"], e["tag"]
        other = trial.foreignFreeze(ctx.expDir, tid, ctx.freezeId, tag)
        if other is not None:
            where = archiveStale(ctx.expDir, tid, tag, str(other))
            log(f"stale {tid}: record from freeze {str(other)[:12]} moved to {where}")
        if trial.isComplete(ctx.expDir, tid, ctx.freezeId, tag):
            rdir = trial.recordDir(ctx.expDir, tag, tid)
            old = paths.readJson(rdir / "record.json")
            if rerunFaults and old.get("failureClass") in (classify.HARNESS, classify.CONTAM):
                n = len(list((ctx.expDir / "trials-excluded").glob(tid + ".*"))) + 1 if (ctx.expDir / "trials-excluded").exists() else 1
                dest = ctx.expDir / "trials-excluded" / f"{tid}.{n}"
                dest.parent.mkdir(exist_ok=True)
                shutil.move(str(rdir), str(dest))
                todo.append(e)
            else:
                log(f"skip {tid}: complete record")
                done.append(old)
        else:
            todo.append(e)

    def writeStop(why):
        with lock:
            stop.set()
            stopFile(ctx.expDir).write_text(
                f"STOP written {datetime.now(timezone.utc).isoformat()} by {why}\n"
                "No further trials were launched. Remove this file after the cause is fixed.\n")

    def one(e):
        if stop.is_set() or stopFile(ctx.expDir).exists():
            log(f"not launched {e['trialId']}: STOP")
            return None
        try:  # the freeze must still hold at the moment of launch, not only when the run started
            now = freeze.verify(ctx.protoPath, ctx.instrumentsRoot)
            if now != ctx.freezeId:
                raise freeze.FreezeError(f"freezeId {now[:12]} differs from the run's {ctx.freezeId[:12]}")
        except freeze.FreezeError as exc:
            writeStop(f"{e['trialId']} pre-launch freeze check: {exc}")
            log(f"FREEZE CHANGED before {e['trialId']}: STOP file written, nothing further will launch")
            return None
        spec = {"trialId": e["trialId"], "experiment": ctx.proto["experiment"], "tag": e["tag"], "model": e["model"],
                "arm": e["arm"], "effort": ctx.proto["effort"], "trigger": protocol.armById(ctx.proto, e["arm"])["trigger"]}
        log(f"start {e['trialId']}")
        rec = trial.run(spec, ctx.proto, ctx.expDir, ctx.instrDir, ctx.meta, ctx.freezeId, ctx.defaults,
                        gateLabelFor(e), ctx.runsRoot, ctx.expectedSkills)
        log(f"done  {e['trialId']} class={rec['failureClass']} wall={rec['wallSeconds']}s endpoints={rec['endpoints']}")
        if rec["failureClass"] == classify.QUOTA:
            writeStop(f"{e['trialId']}: {rec['failureDetail']}")
            log(f"QUOTA_OR_AUTH on {e['trialId']}: STOP file written, nothing further will launch")
        return rec

    with ThreadPoolExecutor(max_workers=max(1, concurrency)) as pool:
        for rec in pool.map(one, todo):
            if rec is not None:
                done.append(rec)
    return done

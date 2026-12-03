"""Shared batch machinery for lab-calibrate and lab-run: run order, resumability, STOP file, concurrency."""
import hashlib
import random
import shutil
import threading
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from pathlib import Path

from . import bench, classify, freeze, paths, protocol, trial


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
    """Everything a batch needs. Resolving the canonical launcher is part of construction: without it nothing is built,
    so lab-run, lab-calibrate and lab-preflight refuse before any trial (bench.LauncherUnavailable)."""

    def __init__(self, protoPath, instrumentsRoot=None, runsRoot=None, launchArgs=()):
        self.protoPath = Path(protoPath).resolve()
        self.expDir = self.protoPath.parent
        self.instrumentsRoot = instrumentsRoot
        self.runsRoot = str(Path(runsRoot).resolve()) if runsRoot else None  # absolute for the launcher's trialRoot
        self.freezeId = freeze.verify(self.protoPath, instrumentsRoot)
        stored = paths.readJson(self.expDir / "hashes.json")
        self.expectedSkills = {n: v["dirSha256"] for n, v in stored["skills"].items()}
        self.proto = protocol.load(self.protoPath)
        self.instrDir = protocol.instrumentDir(self.proto, instrumentsRoot)
        self.meta = paths.readJson(self.instrDir / "instrument.json")
        self.launcher = bench.identity(bench.resolve())
        self.launchArgs = list(launchArgs)  # the launcher's auth options (bench.launchArgs); never recorded


def addLaunchOptions(ap):
    """The launcher's auth options on lab-preflight, lab-calibrate and lab-run (E2E finding F2). A Herdr pane or any
    fresh shell does not inherit the controlling session's CLAUDE_CONFIG_DIR; name the login explicitly."""
    ap.add_argument("--operator-config-dir", metavar="DIR",
                    help="passed to claude-zero-bench: read the operator's login for this config dir (default: "
                         "$CLAUDE_CONFIG_DIR of this shell, else the launcher's default)")
    ap.add_argument("--auth-token-file", metavar="FILE",
                    help="passed to claude-zero-bench: a 0600 file holding a `claude setup-token` token")


def launchArgsOf(a) -> list:
    return bench.launchArgs(a.operator_config_dir, a.auth_token_file)


def archiveStale(expDir, tid, tag, oldFreezeId) -> Path:
    """Move a record made under another freeze to trials-stale/<oldFreezeId12>/<trial id>; it must never be reused."""
    dest = Path(expDir) / "trials-stale" / oldFreezeId[:12] / tid
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.move(str(trial.recordDir(expDir, tag, tid)), str(dest))
    return dest


def execute(ctx: Context, entries: list, gateLabelFor, concurrency=1, rerunFaults=False, log=print, showEndpoints=False,
            extraSpec=None, rerunTrials=()) -> list:
    """Run the entries that lack a complete record for the CURRENT freeze. Stops launching after the first QUOTA_OR_AUTH
    or ENVIRONMENT_UNAVAILABLE (a launcher refusal meaning no trial can run here, classify.REFUSAL_STOPS)
    or the first time the freeze no longer matches the disk. Quiet by default: progress lines carry the trial id, the
    failure class and the wall time; endpoint values go only to files unless showEndpoints is set, so an orchestrating
    agent's context is not exposed to results while it still steers the run."""
    if concurrency > 1 and (ctx.proto.get("launch") or {}).get("confinement") == "disclosed-none":
        # without OS confinement the launcher's cross-arm-isolation check is not-met: concurrent siblings are readable
        raise SystemExit("refusing --concurrency > 1 with launch.confinement disclosed-none: without OS confinement a "
                         "running trial can read its siblings (launcher check cross-arm-isolation not-met)")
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
            if (rerunFaults and old.get("failureClass") in (classify.HARNESS, classify.CONTAM, classify.LAUNCH)) or tid in rerunTrials:
                # rerunTrials: named trial ids (a contrast-key refusal lists them); the old record is kept, never deleted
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
                "arm": e["arm"], "effort": ctx.proto["effort"], "trigger": protocol.armById(ctx.proto, e["arm"])["trigger"],
                **(extraSpec or {})}
        log(f"start {e['trialId']}")
        rec = trial.run(spec, ctx.proto, ctx.expDir, ctx.instrDir, ctx.meta, ctx.freezeId, gateLabelFor(e), ctx.launcher,
                        ctx.runsRoot, ctx.expectedSkills, ctx.launchArgs)
        wall = f"{rec['wallSeconds']}s" if rec["wallSeconds"] is not None else "none (no model launch)"
        line = f"done  {e['trialId']} class={rec['failureClass']} wall={wall}"
        log(line + (f" endpoints={rec['endpoints']}" if showEndpoints else ""))
        if rec["failureClass"] in classify.STOPS:
            writeStop(f"{e['trialId']}: {rec['failureDetail']}")
            log(f"{rec['failureClass']} on {e['trialId']}: STOP file written, nothing further will launch. "
                f"{rec['failureDetail']}")
        return rec

    with ThreadPoolExecutor(max_workers=max(1, concurrency)) as pool:
        for rec in pool.map(one, todo):
            if rec is not None:
                done.append(rec)
    return done


def armSummary(recs) -> list:
    """Per (model, arm): records, excluded from comparisons, trials with a posture denial and with a construct denial,
    and the harness versions recorded. Counts only, never endpoint values."""
    byArm = {}
    for r in recs:
        c = byArm.setdefault((r["model"], r["arm"]), {"records": 0, "excluded": 0, "posture": 0, "construct": 0,
                                                      "versions": set()})
        c["records"] += 1
        c["excluded"] += 0 if r["countsInComparison"] else 1
        split = r.get("permissionDenialSplit") or {}
        c["posture"] += 1 if split.get("posture") else 0
        c["construct"] += 1 if split.get("construct") else 0
        if r.get("claudeCodeVersion"):
            c["versions"].add(r["claudeCodeVersion"])
    return [f"  {m} {x}: {c['records']} records, {c['excluded']} excluded from comparisons, "
            f"{c['posture']} with a posture denial, {c['construct']} with a construct denial, "
            f"Claude Code {', '.join(sorted(c['versions'])) or 'unknown'}" for (m, x), c in sorted(byArm.items())]


def keySummary(recs) -> list:
    """Per model: how many launcher contrast keys the counting records span, per route: the launcher's keySha256 when the
    prompt was declared as template plus trigger (receipt v2), else the key without the prompt (v1 receipts). More than
    one on a route means some contrast on it will be refused by the analysis; the trials outside the largest group are
    listed for `--rerun-trials`. Counts and ids only."""
    out, byModel = [], {}
    for r in recs:
        lc = r.get("launchContrast") or {}
        k = lc.get("keySha256") if lc.get("promptTemplateSha256") else lc.get("armKeySha256")
        if r.get("countsInComparison") and k:
            byModel.setdefault((r["model"], lc.get("route")), {}).setdefault(k, []).append(r["trialId"])
    for (m, route), groups in sorted(byModel.items(), key=lambda kv: (kv[0][0], str(kv[0][1]))):
        if len(groups) == 1:
            out.append(f"  {m} route {route}: one contrast key across {len(next(iter(groups.values())))} counting records")
        else:
            largest = max(groups.values(), key=len)
            others = sorted(t for g in groups.values() if g is not largest for t in g)
            out.append(f"  {m} route {route}: {len(groups)} contrast keys; contrasts on this route will be refused until "
                       f"these are rerun (--rerun-trials {','.join(others)})")
    return out

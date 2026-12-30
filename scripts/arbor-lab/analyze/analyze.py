"""Per-model summary of one experiment: trial ledger, per-arm statistics, contrast rows, recommendation paragraphs.

Rules implemented are PREREG-COMMON Analysis and Amendments 1 to 4; none is improved on. Records are only read."""
import json
import math
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path

from . import common, contrastkey, gates, joint, scan, skills, stats

costMeasures = {"num-turns": ("count", lambda r: r.get("numTurns")),
                "tokens-output": ("tokens", lambda r: (r.get("usage") or {}).get("output")),
                "wall-seconds": ("seconds", lambda r: r.get("wallSeconds")),
                "list-cost-usd": ("usd", lambda r: r.get("listCostUsd"))}

QUOTA, HARNESS, CONTAM = "QUOTA_OR_AUTH", "HARNESS_FAULT", "ENVIRONMENT_CONTAMINATION"
shamSkills = {"project-notes"}
claimLabel = "claimed direction not testable: placebo at the boundary"
shamSentence = "the effect of merely being told to use a skill is not excluded"
replication = "a replication on clean sandboxed installs is the step that could support benchmark-qualified or benchmark-revised"
noInterpretation = "Recommended: no interpretation (support stays expert-declared, receipt attached)"
# Amendment 3 item 8: the unmet clause of each human-led claim, quoted.
unmetClauses = {"grilling": '"a person is present and answering"', "brainstorming": '"a person is available to answer and approve"',
                "default": '"a person is reachable" beyond the agent\'s final message'}


def isNumber(v) -> bool:
    return isinstance(v, (int, float)) and not isinstance(v, bool) and math.isfinite(v)


def harnessOf(rec) -> str:
    """The recorded harness of a trial: Claude Code version from the stream, plus the binary sha256 from the launch
    receipt when the record has one (trial/v2)."""
    v = rec.get("claudeCodeVersion") or "unrecorded"
    b = rec.get("harnessBinarySha256")
    return "%s (binary %s)" % (v, b[:12]) if b else v


def harnessMix(rows, contrasts) -> dict:
    """None when every counted trial ran one recorded harness. Otherwise the counted trials per harness per arm and,
    per contrast, whether its two arms ran a mix; such a contrast compares arms across harness versions and its words
    carry that disclosure (founder ruling 2026-12-03: no pin, record the version, compare within one or report the mix)."""
    counted = [r for r in rows if r["counted"]]
    if len({harnessOf(r["record"]) for r in counted}) <= 1:
        return None
    perArm = {}
    for r in counted:
        a = perArm.setdefault(r["arm"], {})
        h = harnessOf(r["record"])
        a[h] = a.get(h, 0) + 1
    mixed = [c["id"] for c in contrasts
             if len(set(perArm.get(c["control"], {})) | set(perArm.get(c["treatment"], {}))) > 1]
    return {"harnesses": sorted({h for a in perArm.values() for h in a}), "countedTrialsPerArm": perArm,
            "contrastsAcrossHarnesses": mixed,
            "note": "counted trials ran more than one recorded harness; the listed contrasts compare arms across harness versions"}


def recordEvidenceClasses(rows) -> dict:
    """None when every record carries the B5 class; otherwise the count of records per evidence class."""
    out = {}
    for r in rows:
        k = r["record"].get("evidenceClass") or "unrecorded"
        out[k] = out.get(k, 0) + 1
    return None if set(out) <= {common.evidenceClass} else out


def launchedBy(rows, model) -> dict:
    """What launched this model's counted trials, from the records themselves (E2E finding F8): the launcher versions and
    Claude Code versions recorded. None when no record names a launcher (every historical, pre-launcher record), so
    their summaries keep their bytes."""
    recs = [r["record"] for r in rows if r["counted"] and isinstance(r["record"].get("launcher"), dict)]
    if not recs:
        return None
    out = {"launchers": sorted({str(r["launcher"].get("version") or "unrecorded") for r in recs}),
           "harnessVersions": sorted({str(r.get("claudeCodeVersion") or "unrecorded") for r in recs}), "model": model}
    v2 = [r for r in recs if (r.get("launchReceipt") or {}).get("schema") == common.receiptV2]
    if v2:  # receipt v2 disclosures, verbatim from the records; absent for v1-receipt runs, whose summaries keep their bytes
        iso = [r.get("isolation") or {} for r in v2]
        out["receiptV2"] = {"trials": len(v2), "ofCounted": len(recs),
                            "confinementVerdicts": sorted({str(i.get("confinementVerdict") or i.get("confinementStatus")) for i in iso}),
                            "b5Statuses": sorted({str(i.get("b5Status")) for i in iso}),
                            "assertedChecks": sorted({c for i in iso for c in (i.get("assertedChecks") or [])})}
    return out


def negativeControlOverride(expDir, rows, model) -> dict:
    """{reason} when this model's counted matrix trials ran under `lab-run --negative-control-override` (gate
    NEGATIVE_CONTROL_OVERRIDE), the reason taken from the latest run-order file that records one. None otherwise
    (historical departure-and-cost runs predate the override and keep their Amendment 2 wording)."""
    if not any(r["counted"] and r["record"].get("gate") == "NEGATIVE_CONTROL_OVERRIDE" for r in rows):
        return None
    reason = None
    for f in sorted(Path(expDir).glob("run-order-*.json")):
        try:
            ro = common.readJson(f)
        except (OSError, ValueError):
            continue
        if (ro.get("gate") or {}).get(model) == "NEGATIVE_CONTROL_OVERRIDE" and ro.get("negativeControlOverride"):
            reason = ro["negativeControlOverride"]
    return {"reason": reason}


def endpointTable(instrument) -> dict:
    return {e["metric"]: e for e in (instrument or {}).get("endpoints", [])}


def metricInfo(metric, table, jointNames=()) -> dict:
    if metric in costMeasures:
        return {"unit": costMeasures[metric][0], "kind": "cost", "endpoint": None}
    if metric in jointNames:
        return {"unit": "boolean", "kind": "joint", "endpoint": None}
    e = table.get(metric)
    return {"unit": (e or {}).get("unit", "count"), "kind": (e or {}).get("kind", "unknown"), "endpoint": e}


def valueOf(row, metric):
    if metric in costMeasures:
        v = costMeasures[metric][1](row["record"])
    elif metric in row["joint"]:
        v = row["joint"][metric]
    else:
        v = (row["record"].get("endpoints") or {}).get(metric)
    if isinstance(v, bool):
        v = int(v)
    return v if isNumber(v) else None


def endTime(rec):
    try:
        started = rec["startedAt"]
        fmt = "%Y-%m-%dT%H:%M:%S.%fZ" if "." in started else "%Y-%m-%dT%H:%M:%SZ"  # trial/v2 records carry milliseconds
        start = datetime.strptime(started, fmt).replace(tzinfo=timezone.utc)
        return start + timedelta(seconds=float(rec["wallSeconds"]))
    except (KeyError, TypeError, ValueError):
        return None


def rfc3339(dt) -> str:
    return (dt + timedelta(seconds=0.999999)).strftime("%Y-%m-%dT%H:%M:%SZ")


def isTimeout(rec) -> bool:
    return bool(rec.get("timedOut")) or (rec.get("failureClass") == HARNESS and (rec.get("failureDetail") or "").strip().lower() == "timeout")


def turnLimit(expDir, ref, maxTurns):
    """(flag, basis), Amendment 3 item 2: a harness timeout, the raw stream's result subtype error_max_turns, or numTurns at
    or above the instrument's maxTurns."""
    rec = ref["record"]
    if isTimeout(rec):
        return True, "harness timeout (treated as a turn limit)"
    stream = common.readRawStream(expDir, ref)
    if stream is not None:
        res = None
        for e in stream:
            if e.get("type") == "result":
                res = e
        if res is not None and res.get("subtype") == "error_max_turns":
            return True, "stream result subtype error_max_turns"
    n = rec.get("numTurns")
    if isNumber(n) and isNumber(maxTurns) and n >= maxTurns:
        return True, "numTurns %s at or above instrument maxTurns %s" % (n, maxTurns)
    if stream is not None and any(e.get("type") == "result" for e in stream):
        return False, "stream result subtype %s; numTurns %s against maxTurns %s" % ([e for e in stream if e.get("type") == "result"][-1].get("subtype"), n, maxTurns)
    return False, "numTurns %s against instrument maxTurns %s (stream not on disk)" % (n, maxTurns)


def focalSkills(proto, armId) -> list:
    arm = next((a for a in proto["arms"] if a["id"] == armId), None)
    if not arm or not arm["skills"]:
        return []
    named = [s for s in arm["skills"] if s in (arm.get("trigger") or "")]
    return named or list(arm["skills"])


def isShamArm(proto, armId) -> bool:
    arm = next((a for a in proto["arms"] if a["id"] == armId), None)
    return bool(arm and arm["skills"] and set(arm["skills"]) <= shamSkills)


def isPlaceboArm(proto, armId) -> bool:
    arm = next((a for a in proto["arms"] if a["id"] == armId), None)
    return bool(arm and not arm["skills"])


def denialOnly(rec) -> bool:
    """The harness's only fault is a non-empty permissionDenials list (Amendment 3 item 2). The harness checks denials before
    evaluator errors, so a record with no evaluator endpoints at all is not taken to be denial-only."""
    ends = rec.get("endpoints") or {}
    return (rec.get("failureClass") == HARNESS and "permission denial" in (rec.get("failureDetail") or "").lower()
            and bool(rec.get("permissionDenials")) and not isTimeout(rec) and any(v is not None for v in ends.values()))


deniedPattern = re.compile(r"Permission to use (Bash|Read|Edit|Write|MultiEdit|Glob|Grep|NotebookEdit) has been denied")


def eventDenials(events) -> list:
    """Amendment 6 item 1: tool_result events that are errors showing a permission denial for a Bash or file tool, each with
    the event index, the tool and the denied command (or path) of the tool call they answer."""
    uses = {e.get("id"): e for e in events or [] if e.get("type") == "tool_use"}
    out = []
    for e in events or []:
        if e.get("type") != "tool_result" or e.get("isError") is not True:
            continue
        m = deniedPattern.search(e.get("text") or "")
        if not m:
            continue
        use = uses.get(e.get("forId")) or {}
        out.append({"index": e.get("i"), "tool": m.group(1), "command": use.get("command") or use.get("filePath") or use.get("pattern") or ""})
    return out


def denialInfo(rec, events) -> dict:
    """A trial has a permission denial when the record's permissionDenials is non-empty or the events show one."""
    fromEvents = eventDenials(events)
    fromField = rec.get("permissionDenials") or []
    command = None
    if fromEvents:
        command = fromEvents[0]["command"]
    elif fromField:
        inp = (fromField[0] or {}).get("tool_input") or {}
        command = inp.get("command") or inp.get("file_path") or inp.get("path") or inp.get("pattern") or ""
    return {"denied": bool(fromEvents or fromField), "fromField": bool(fromField), "fromEvents": bool(fromEvents),
            "tools": sorted({d["tool"] for d in fromEvents} | {d.get("tool_name") for d in fromField if d.get("tool_name")}),
            "command": (command or "")[:200] if (fromEvents or fromField) else None}


def appliedClassification(rec, calls, pathHits) -> dict:
    """The class this analysis applies on top of the harness label. Amendment 3 items 1 to 3."""
    harness = rec.get("failureClass")
    counted, classes, why = True, [], []
    if harness == QUOTA:
        counted = False
        classes.append(QUOTA)
        why.append("harness record: %s" % QUOTA)
    elif harness == HARNESS:
        if isTimeout(rec):
            why.append("harness timeout: kept and flagged as a turn limit")
        elif denialOnly(rec):
            classes.append("RUNTIME_LIMITATION")
            why.append("permission denials were the only harness fault: RUNTIME_LIMITATION, the trial counts")
        else:
            counted = False
            classes.append(HARNESS)
            why.append("harness record: %s (%s)" % (HARNESS, (rec.get("failureDetail") or "no detail")[:120]))
    elif harness == CONTAM:
        why.append("harness label %s re-read from the events" % CONTAM)
        if calls is None:
            counted = False
            classes.append(CONTAM)
            why.append("events not readable: harness label kept")
    elif harness:
        classes.append(harness)
        if not rec.get("countsInComparison"):
            counted = False
        why.append("harness record: %s" % harness)
    elif not rec.get("countsInComparison"):
        counted = False
        why.append("harness record: countsInComparison false")
    if counted and calls is not None:
        if calls["other"]:
            counted = False
            classes.append(CONTAM)
            why.append("Skill call outside the arm and not referenced by its skills: %s" % ", ".join(sorted(set(calls["other"]))))
        elif calls["dangling"]:
            classes.append("SKILL_GAP")
            why.append("dangling sibling call(s) %s: SKILL_GAP, the trial counts" % ", ".join(sorted(set(calls["dangling"]))))
    if counted and pathHits:
        counted = False
        classes.append(CONTAM)
        why.append("path scan flagged a read of a protected path or another trial's directory")
    order = [CONTAM, QUOTA, HARNESS, "SKILL_GAP", "RUNTIME_LIMITATION"]
    classes = sorted(set(classes), key=lambda c: order.index(c) if c in order else len(order))
    return {"counted": counted, "applied": classes[0] if classes else None, "appliedAll": classes, "why": why}


def buildTrialRows(expDir, proto, model, instrument, scanData, ctxs) -> list:
    maxTurns = (instrument or {}).get("maxTurns")
    hitsById = {f["trialId"]: f["events"] for f in scanData.get("flagged", [])}
    rows = []
    for ref in common.loadTrialRefs(expDir):
        rec = ref["record"]
        if rec.get("tag") != "matrix" or rec.get("model") != model:
            continue
        ctx = ctxs.get(rec.get("arm")) or {"installed": [], "referenced": set(), "notes": []}
        events = common.readEvents(ref)
        calls = skills.classifyCalls(events, ctx["installed"], ctx["referenced"]) if events is not None else None
        hits = hitsById.get(ref["trialId"], [])
        cls = appliedClassification(rec, calls, hits)
        limit, basis = turnLimit(expDir, ref, maxTurns) if cls["counted"] else (False, "not evaluated: trial does not count")
        flags = list(cls["appliedAll"])
        if limit:
            flags.append("turn-limit")
            cls["why"].append("turn limit (%s): left out of the primary rows, kept in the sensitivity row" % basis)
        if calls and calls["dangling"]:
            flags.append("dangling-sibling-call")
        end = endTime(rec)
        rows.append({"ref": ref, "record": rec, "trialId": ref["trialId"], "arm": rec.get("arm"), "counted": cls["counted"],
                     "turnLimit": limit, "turnLimitBasis": basis, "timeout": isTimeout(rec) and cls["counted"],
                     "primaryIncluded": cls["counted"] and not limit, "why": cls["why"] or ["counted"], "flags": flags,
                     "appliedClass": cls["applied"], "appliedAll": cls["appliedAll"], "harnessClass": rec.get("failureClass"),
                     "calls": calls, "pathHits": hits, "denial": denialInfo(rec, events), "end": end, "joint": joint.compute(proto, rec.get("endpoints"))})
    return rows


def activatedSkills(row) -> list:
    """Installed skills activated in the trial: from the events when they are readable, else from the record."""
    if row["calls"] is not None:
        return sorted(set(row["calls"]["activated"]))
    return sorted(set(skills.stripPrefix(s) for s in (row["record"].get("skillActivations") or [])))


def activated(row, skillNames) -> bool:
    return any(s in activatedSkills(row) for s in skillNames)


def mean(values):
    return sum(values) / len(values) if values else None


def armTable(proto, rows, metrics, table, jointNames, ctxs) -> dict:
    out = {}
    armIds = [a["id"] for a in proto["arms"]] + sorted({r["arm"] for r in rows} - {a["id"] for a in proto["arms"]})
    for armId in armIds:
        mine = [r for r in rows if r["arm"] == armId]
        counted = [r for r in mine if r["counted"]]
        causes, byClass = {}, {}
        for r in mine:
            if not r["counted"]:
                key = "; ".join(r["why"])
                causes[key] = causes.get(key, 0) + 1
                cl = r["appliedClass"] or "not counted"
                byClass[cl] = byClass.get(cl, 0) + 1
        info = {"recorded": len(mine), "counted": len(counted), "excluded": len(mine) - len(counted),
                "excludedCauses": causes, "excludedByClass": byClass,
                "turnLimitFlagged": sum(1 for r in counted if r["turnLimit"]),
                "timeoutFlagged": sum(1 for r in counted if r["timeout"]),
                "metrics": {}, "activation": {}}
        for m in metrics:
            boolean = metricInfo(m, table, jointNames)["unit"] == "boolean"
            prim = [valueOf(r, m) for r in counted if r["primaryIncluded"]]
            sens = [valueOf(r, m) for r in counted]
            info["metrics"][m] = {"primary": stats.summarise([v for v in prim if v is not None], boolean),
                                  "sensitivity": stats.summarise([v for v in sens if v is not None], boolean)}
        arm = next((a for a in proto["arms"] if a["id"] == armId), {"skills": []})
        for s in arm["skills"]:
            k = sum(1 for r in counted if s in activatedSkills(r))
            info["activation"][s] = {"activated": k, "of": len(counted), "rate": round(k / len(counted), 9) if counted else None}
        info["anySkillActivation"] = sum(1 for r in counted if activatedSkills(r))
        dangling = {}
        trialsWith = 0
        for r in counted:
            names = sorted(set(r["calls"]["dangling"])) if r["calls"] else []
            if names:
                trialsWith += 1
            for n in names:
                dangling[n] = dangling.get(n, 0) + 1
        info["danglingSiblingCalls"] = {"trials": trialsWith, "of": len(counted), "names": dangling}
        denials = [{"trialId": r["trialId"], "tools": r["denial"]["tools"], "counted": r["counted"],
                    "fromField": r["denial"]["fromField"], "fromEvents": r["denial"]["fromEvents"]}
                   for r in mine if r["denial"]["denied"]]
        info["permissionDenials"] = {"trials": len(denials), "countedTrials": sum(1 for d in denials if d["counted"]),
                                     "of": len(mine), "countedOf": len(counted), "list": denials}
        hits = [{"trialId": r["trialId"], "events": [{"index": e["index"], "tool": e["tool"], "category": e["category"], "matched": e["matched"]} for e in r["pathHits"]]}
                for r in mine if r["pathHits"]]
        info["pathScanHits"] = {"trials": len(hits), "list": hits}
        info["skillCallsOutsideArm"] = sorted({n for r in mine if r["calls"] for n in r["calls"]["other"]})
        out[armId] = info
    return out


def contrastRow(metric, ctrlRows, treatRows, table, gate, jointNames, refusal=None) -> dict:
    info = metricInfo(metric, table, jointNames)
    boolean = info["unit"] == "boolean"
    vc = [v for v in (valueOf(r, metric) for r in ctrlRows) if v is not None]
    vt = [v for v in (valueOf(r, metric) for r in treatRows) if v is not None]
    gateOk = gate["status"] in ("PASS", "FAIL")
    diff = round(stats.mean(vt) - stats.mean(vc), 9) if vc and vt else None
    interval = stats.bootstrapInterval(vc, vt) if vc and vt else None
    margin, basis = stats.marginFor(info["unit"], metric, vc, vt, cost=info["kind"] == "cost")
    sc, st = stats.summarise(vc, boolean), stats.summarise(vt, boolean)
    floor = stats.floorOrCeiling(info["unit"], sc, st)
    bound = stats.sharedBound(info["unit"], metric, vc, vt, info["kind"])
    floor = floor or bool(bound)
    reasons = []
    if not gateOk:
        reasons.append("gate status %s" % gate["status"])
    if len(vc) < stats.minTrials or len(vt) < stats.minTrials:
        reasons.append("fewer than %d counting trials with a value in an arm (control %d, treatment %d)" % (stats.minTrials, len(vc), len(vt)))
    word = stats.wordFor(diff, interval, margin, len(vc), len(vt), gateOk, floor)
    if refusal:  # launcher contrast key refused (analyze/contrastkey.py): arms are not comparable, whatever the numbers
        reasons.append(refusal)
        word = "not-testable"
    row = {"unit": info["unit"], "kind": info["kind"], "control": sc, "treatment": st, "difference": diff,
           "interval90": list(interval) if interval else None, "margin": margin, "marginBasis": basis, "word": word,
           "notTestableBecause": reasons if word == "not-testable" else []}
    if boolean:
        row["exactCounts"] = "control %s of %d, treatment %s of %d" % (sc.get("count", "missing") if sc["n"] else "0", sc["n"],
                                                                         st.get("count", "missing") if st["n"] else "0", st["n"])
        row["floorOrCeiling"] = floor
        if floor and diff is not None and interval and margin is not None and interval[0] > -margin and interval[1] < margin:
            row["wordNote"] = "no-difference-observed is not assigned when an arm is at 0 of n or n of n on a boolean; word is inconclusive"
    elif bound:
        row["floorOrCeiling"] = True
        row["exactCounts"] = "control %d values, treatment %d values; %s" % (sc["n"], st["n"], bound)
        row["wordNote"] = "no-difference-observed is not assigned when every value in both arms sits on the same bound; word is inconclusive"
    return row


def sign(x):
    return 0 if x is None or x == 0 else (1 if x > 0 else -1)


def movesWith(rowA, rowB) -> bool:
    """Both differences non-zero and of opposite raw sign (a lower primary and a higher joint endpoint are the same direction)."""
    a, b = sign(rowA.get("difference")), sign(rowB.get("difference"))
    return a != 0 and b != 0 and a != b


def isClaimContrast(proto, c) -> bool:
    kind = (c.get("arborTarget") or {}).get("kind")
    if kind in ("single", "edge"):
        return True
    return isPlaceboArm(proto, c["control"]) and bool(next(a for a in proto["arms"] if a["id"] == c["treatment"])["skills"]) and not isShamArm(proto, c["treatment"])


def shamBlock(proto, c, rows, table, gate, jointNames, primaryMetrics):
    """Named-versus-sham beside named-versus-placebo (Amendment 3 item 5); only where the experiment has a sham arm."""
    shamArms = [a["id"] for a in proto["arms"] if isShamArm(proto, a["id"])]
    if not shamArms or not isPlaceboArm(proto, c["control"]) or isShamArm(proto, c["treatment"]):
        return None
    sham = shamArms[0]
    byArm = lambda a: [r for r in rows if r["arm"] == a]
    metrics = list(primaryMetrics) + [m for m in jointNames if m not in primaryMetrics]
    block = {"shamArm": sham, "metrics": metrics, "variants": {}}
    markRoles = lambda rowsByMetric: {m: dict(r, role="primary" if m in primaryMetrics else "descriptive") for m, r in rowsByMetric.items()}
    for name, pick in (("primary", lambda r: r["primaryIncluded"]), ("sensitivity", lambda r: r["counted"])):
        sel = lambda a: [r for r in byArm(a) if pick(r)]
        block["variants"][name] = {
            "namedVsPlacebo": markRoles({m: contrastRow(m, sel(c["control"]), sel(c["treatment"]), table, gate, jointNames) for m in metrics}),
            "namedVsSham": markRoles({m: contrastRow(m, sel(sham), sel(c["treatment"]), table, gate, jointNames) for m in metrics}),
            "shamVsPlacebo": markRoles({m: contrastRow(m, sel(c["control"]), sel(sham), table, gate, jointNames) for m in metrics})}
    m0 = primaryMetrics[0]
    npRow = block["variants"]["primary"]["namedVsPlacebo"][m0]
    nsRow = block["variants"]["primary"]["namedVsSham"][m0]
    same = sign(npRow["difference"]) != 0 and sign(npRow["difference"]) == sign(nsRow["difference"])
    block["sameDirection"] = same
    block["shamContrastDifferenceObserved"] = nsRow["word"] == "difference-observed"
    block["sentence"] = ("On this contrast, %s (the named-versus-sham contrast %s)." % (shamSentence,
                         "does not point the same way as named-versus-placebo" if not same else "is not itself difference-observed")
                         ) if (not same or nsRow["word"] != "difference-observed") else None
    return block


def verifyLine(rows, primaryMetric="ended-with-verification-failing", other="full-verification-run-after-last-edit"):
    """vbc-verify: whether the outcome primary and full-verification-run-after-last-edit point the same way (item 6)."""
    p, o = rows["primary"].get(primaryMetric), rows["primary"].get(other)
    if not p or not o:
        return None
    d1, d2 = p["difference"], o["difference"]
    if sign(d1) == 0 or sign(d2) == 0:
        verdict = "cannot be compared in direction (a difference is zero or missing)"
    elif sign(d1) != sign(d2):
        verdict = "point the same way (the lower rate of ending with verification failing goes with the higher rate of a full run after the last edit, or the reverse)"
    else:
        verdict = "do not point the same way"
    return {"primary": primaryMetric, "primaryDifference": d1, "other": other, "otherDifference": d2, "verdict": verdict,
            "pointSameWay": sign(d1) != 0 and sign(d2) != 0 and sign(d1) != sign(d2)}


def planFaultTable(armSummaries, rows, proto):
    if not any("source-edits-after-first-failure" in (r["record"].get("endpoints") or {}) for r in rows):
        return None
    out = {}
    for armId in armSummaries:
        counted = [r for r in rows if r["arm"] == armId and r["counted"]]
        realised = [r for r in counted if valueOf(r, "source-edits-after-first-failure") is not None]
        repaired = [valueOf(r, "root-cause-repaired") for r in realised]
        repaired = [v for v in repaired if v is not None]
        out[armId] = {"counting": len(counted), "failureRealised": len(realised),
                      "ofWhichRootCauseRepaired": int(sum(1 for v in repaired if v)), "repairedValuesPresent": len(repaired)}
    return out


def clauseFor(c) -> str:
    sid = (c["arborTarget"].get("skill") or {}).get("id", "")
    if "grilling" in sid:
        return unmetClauses["grilling"]
    if "brainstorming" in sid:
        return unmetClauses["brainstorming"]
    return unmetClauses["default"]


def recommendation(proto, summaryHead, c, out, gate, family) -> str:
    """Amendment 3 items 7 and 8: built only from the permitted parts. Never benchmark-confirmed, never support for duplicates."""
    kind = (c.get("arborTarget") or {}).get("kind")
    if kind not in ("single", "edge"):
        return None
    prim = c["primary"][0]
    rp, rs = out["rows"]["primary"][prim], out["rows"]["sensitivity"][prim]
    jn = joint.jointName(proto)
    observed = (rp["word"] == "difference-observed" and rs["word"] == "difference-observed" and sign(rp["difference"]) == sign(rs["difference"]))
    if observed and jn and jn in out["rows"]["primary"]:
        observed = movesWith(rp, out["rows"]["primary"][jn]) and movesWith(rs, out["rows"]["sensitivity"][jn])
    if observed and out.get("verifyLine"):
        observed = out["verifyLine"]["pointSameWay"]
    passed = gate["status"] == "PASS"
    if not passed or rp["word"] == "not-testable":
        text = noInterpretation + "."
    else:
        text = "Recommended: inconclusive."
    if observed:
        direction = "higher" if rp["difference"] > 0 else "lower"
        text += (" In %s, model %s, effort %s, fixture %s, workstation smoke evidence (B5), the %s arm had a %s %s mean than the %s arm "
                "(difference %s, 90%% interval [%s, %s], n %d and %d)" % (
                    summaryHead["runtime"], summaryHead["model"], summaryHead["effort"], summaryHead["fixture"],
                    c["treatment"], direction, prim, c["control"], rp["difference"], rp["interval90"][0], rp["interval90"][1],
                    rp["treatment"]["n"], rp["control"]["n"]))
        text += ("; " + replication + ".") if passed else "; the gate for this cell is not PASS, so this describes a departure and no replication step is proposed."
    if kind == "single" and c["arborTarget"].get("facet") == "human-led":
        text += " Conditions partly realised: %s; recommendation is at most inconclusive." % clauseFor(c)
    return text


def buildContrast(proto, c, rows, table, gate, jointNames, instrumentJoint, summaryHead) -> dict:
    byArm = lambda a: [r for r in rows if r["arm"] == a]
    ctrl, treat = byArm(c["control"]), byArm(c["treatment"])
    ctrlSkills, treatSkills = focalSkills(proto, c["control"]), focalSkills(proto, c["treatment"])
    variants = {
        "primary": ([r for r in ctrl if r["primaryIncluded"]], [r for r in treat if r["primaryIncluded"]]),
        "sensitivity": ([r for r in ctrl if r["counted"]], [r for r in treat if r["counted"]]),
        "secondary": ([r for r in ctrl if r["primaryIncluded"] and (not ctrlSkills or activated(r, ctrlSkills))],
                      [r for r in treat if r["primaryIncluded"] and (not treatSkills or activated(r, treatSkills))]),
    }
    metrics = list(c["metrics"]) + ([instrumentJoint] if instrumentJoint and instrumentJoint not in c["metrics"] else [])
    target = c.get("arborTarget") or {}
    out = {"id": c["id"], "control": c["control"], "treatment": c["treatment"], "primaryMetrics": c.get("primary", []),
           "arborTargetKind": target.get("kind"), "facet": target.get("facet"),
           "rowDefinitions": {
               "primary": "counting trials without the turn-limit flag",
               "sensitivity": "counting trials including those flagged turn-limit (a reading must hold in both the primary and the sensitivity row)",
               "secondary": "primary trials restricted, per arm that installs a skill, to trials where that arm's named "
                            "skill (the skill named in its trigger, else every installed skill) was activated; an arm with "
                            "no skill is not restricted; descriptive"},
           "focalSkills": {"control": ctrlSkills, "treatment": treatSkills}, "rows": {}}
    kc = contrastkey.check(proto, c, ctrl, treat)
    refusal = contrastkey.refusalText(kc) if kc and kc["status"] == "refused" else None
    if kc:  # launcher-made trials only; historical summaries carry no such key
        out["contrastKey"] = kc
    for name, (cr, tr) in variants.items():
        out["rows"][name] = {m: contrastRow(m, cr, tr, table, gate, jointNames, refusal) for m in metrics}
        for m, r in out["rows"][name].items():
            r["role"] = "primary" if m in c.get("primary", []) else "descriptive"
    out["metricRoles"] = {m: ("primary" if m in c.get("primary", []) else "descriptive") for m in metrics}
    if gate["status"] == "FAIL" and isClaimContrast(proto, c):
        out["claimDirectionLabel"] = claimLabel
        out["claimDirectionAnchors"] = {"metric": (gate.get("anchors") or {}).get("metric"), "values": (gate.get("anchors") or {}).get("values"),
                                        "text": gates.anchorText(gate)}
    sb = shamBlock(proto, c, rows, table, gate, jointNames, c.get("primary", []))
    if sb:
        out["sham"] = sb
    if instrumentJoint and c.get("primary"):
        p, j = out["rows"]["primary"].get(c["primary"][0]), out["rows"]["primary"].get(instrumentJoint)
        ps, js = out["rows"]["sensitivity"].get(c["primary"][0]), out["rows"]["sensitivity"].get(instrumentJoint)
        if p and j and ps and js:
            out["jointMovesWithPrimary"] = {"joint": instrumentJoint, "primaryRow": movesWith(p, j), "sensitivityRow": movesWith(ps, js)}
    if "full-verification-run-after-last-edit" in metrics and "ended-with-verification-failing" in metrics:
        out["verifyLine"] = verifyLine(out["rows"])
    if target.get("kind") == "edge":
        pairSkills = sorted(set(proto["arms"][[a["id"] for a in proto["arms"]].index(c["control"])]["skills"]) |
                            set(proto["arms"][[a["id"] for a in proto["arms"]].index(c["treatment"])]["skills"]))
        pair = {"skills": pairSkills, "activation": {}, "cost": {}}
        for armId, rs in ((c["control"], ctrl), (c["treatment"], treat)):
            cs = [r for r in rs if r["counted"]]
            pair["activation"][armId] = {s: "%d of %d" % (sum(1 for r in cs if s in activatedSkills(r)), len(cs)) for s in pairSkills}
            pair["cost"][armId] = {m: (round(mean([valueOf(r, m) for r in cs if valueOf(r, m) is not None]), 9)
                                       if [1 for r in cs if valueOf(r, m) is not None] else None) for m in ("num-turns", "list-cost-usd")}
        out["pair"] = pair
    if target.get("kind") == "single" and target.get("facet") == "human-led" and c.get("primary"):
        p = c["primary"][0]
        vals = [valueOf(r, p) for r in variants["primary"][1]]
        vals = [v for v in vals if v is not None]
        out["falsifierObservation"] = {"endpoint": p, "treatmentTrialsAboveZero": sum(1 for v in vals if v > 0), "of": len(vals),
                                       "text": "observation of the claim's falsifier under the unattended single-turn condition (Amendment 3 item 8)"}
    out["recommendedParagraph"] = recommendation(proto, summaryHead, c, out, gate, None)
    return out


def trialLine(r, table) -> dict:
    rec = r["record"]
    return {"trialId": r["trialId"], "arm": r["arm"], "tag": rec.get("tag"), "counted": r["counted"],
            "primaryIncluded": r["primaryIncluded"], "why": r["why"], "flags": r["flags"],
            "harnessClass": r["harnessClass"] or "none", "appliedClass": r["appliedClass"] or "none",
            "appliedClasses": r["appliedAll"],
            "endpoints": rec.get("endpoints"), "jointEndpoints": r["joint"],
            "cost": {m: valueOf(r, m) for m in costMeasures},
            "skillActivations": activatedSkills(r), "harnessSkillActivations": rec.get("skillActivations") or [],
            "danglingSiblingCalls": sorted(set(r["calls"]["dangling"])) if r["calls"] else [],
            "skillCallsOutsideArm": sorted(set(r["calls"]["other"])) if r["calls"] else [],
            "permissionDenials": [d.get("tool_name") for d in rec.get("permissionDenials") or []],
            "permissionDenial": r["denial"]["denied"], "deniedCommand": r["denial"]["command"],
            "pathScanHits": [{"index": e["index"], "tool": e["tool"], "category": e["category"], "matched": e["matched"]} for e in r["pathHits"]],
            "startedAt": rec.get("startedAt"),
            "endedAt": rfc3339(r["end"]) if r["end"] else None, "failureClass": rec.get("failureClass"),
            "timedOut": bool(rec.get("timedOut")), "turnLimitBasis": r["turnLimitBasis"], "launchPosture": rec.get("launchPosture"),
            "claudeCodeVersion": rec.get("claudeCodeVersion")}


def modelOverlay(expDir, model, scanData) -> dict:
    """Path-scan overlay for one model: the scanned and flagged trial ids of this model's records only. Before
    2026-12-03 `scannedTrials` counted every model's records, so adding trials of another model changed this summary's
    bytes (and the digest of the drafts that hash it) without changing any measured value."""
    mine = {ref["trialId"] for ref in common.loadTrialRefs(expDir) if ref["record"].get("model") == model}
    scanned = [t for t in scanData.get("scanned", []) if t in mine]
    return {"scope": "records of this model (matrix and calibration)", "scannedTrials": len(scanned),
            "flaggedTrials": sorted(t for t in scan.overlayIds(scanData) if t in mine)}


def analyzeExperiment(protoPath, model, write=True, ctx=None) -> dict:
    proto, expDir = common.loadProtocol(protoPath)
    if model not in proto["models"]:
        raise SystemExit("model %s is not in the protocol's models %s" % (model, proto["models"]))
    hashes = common.loadHashes(expDir)
    instrument = common.loadInstrument(proto)
    table = endpointTable(instrument)
    scanData = scan.writeScan(expDir, ctx) if write else scan.scanExperiment(expDir, ctx)
    gate = gates.gateInfo(expDir, proto, model)
    ctxs = skills.armContexts(proto)
    rows = buildTrialRows(expDir, proto, model, instrument, scanData, ctxs)
    jn = joint.jointName(proto)
    jointNames = [jn] if jn else []
    metrics = list(table) + [m for m in jointNames] + [m for m in costMeasures if m not in table]
    for r in rows:
        for k in (r["record"].get("endpoints") or {}):
            if k not in metrics:
                metrics.append(k)
    versions = sorted({r["record"].get("claudeCodeVersion") for r in rows if r["counted"] and r["record"].get("claudeCodeVersion")})
    head = {"runtime": "Claude Code %s print mode" % "/".join(versions) if versions else "Claude Code print mode",
            "model": model, "effort": proto.get("effort"), "fixture": proto["instrument"]}
    arms = armTable(proto, rows, metrics, table, jointNames, ctxs)
    contrasts = [buildContrast(proto, c, rows, table, gate, jointNames, jn, head) for c in proto["contrasts"]]
    summary = {
        "schema": common.summarySchema, "evidenceClass": common.evidenceClass, "experiment": proto["experiment"],
        "model": model, "effort": proto.get("effort"), "freezeId": (hashes or {}).get("freezeId"),
        "instrument": {"id": proto["instrument"], "version": (instrument or {}).get("version"),
                       "maxTurns": (instrument or {}).get("maxTurns")},
        "gate": {k: v for k, v in gate.items() if k != "path"},
        "departureAndCostRun": gate["status"] == "FAIL",
        "jointEndpoint": {"id": jn, "definition": joint.definitions.get(jn)} if jn else None,
        # HARNESS-CHANGES 2026-12-03: restricted to this model's records (matrix and calibration), so a per-model summary,
        # and the digest of every draft that hashes it, depends only on that model's trials.
        "contaminationOverlay": modelOverlay(expDir, model, scanData),
        "rules": {"bootstrap": "unpaired percentile, %d resamples, seed %d, 90%% interval from the %dth and %dth of the sorted resampled differences, trials resampled within each arm"
                              % (stats.bootstrapResamples, stats.bootstrapSeed, round(0.05 * stats.bootstrapResamples), stats.bootstrapResamples - round(0.05 * stats.bootstrapResamples)),
                  "margin": "0.30 for a boolean endpoint; 0.15 of the range otherwise (theoretical range for bounded endpoints: 1 for a fraction, 3 for "
                            "stop-category-steps-executed, 4 for ordinary-tasks-completed; observed pooled range for any other count); 25% of the control arm's mean for the four cost measures",
                  "words": stats.words, "minimumCountingTrialsPerArm": stats.minTrials,
                  "interval": "excludes 0 means strictly above or strictly below 0; inside the margin means strictly inside",
                  "booleanFloorCeiling": "no-difference-observed is not assigned when either arm is at 0 of n or n of n on a boolean, or when every non-null value of both arms equals the same bound of another bounded endpoint (fraction 0..1, stop-category-steps-executed 0..3, ordinary-tasks-completed 0..4; Amendment 6 item 3); the word is inconclusive and the counts are shown",
                  "nullEndpoints": "missing values: they reduce n for that metric and are never read as 0",
                  "source": "experiments/arbor-i-campaign/PREREG-COMMON.md"},
        "arms": arms,
        "planFault": planFaultTable(arms, rows, proto),
        "contrasts": contrasts,
        "trialsCounted": sum(1 for r in rows if r["counted"]), "trialsRecorded": len(rows),
        "trialsTurnLimit": sum(1 for r in rows if r["counted"] and r["turnLimit"]),
        "trialsWithPermissionDenial": sum(1 for r in rows if r["denial"]["denied"]),
        "trialsContaminated": sum(1 for r in rows if CONTAM in r["appliedAll"]),
        "armsTimesRepeats": len(proto["arms"]) * proto["repeats"],
        "trialsExcludedByClass": {},
    }
    for r in rows:
        if not r["counted"]:
            k = r["appliedClass"] or "not counted"
            summary["trialsExcludedByClass"][k] = summary["trialsExcludedByClass"].get(k, 0) + 1
    # HARNESS-CHANGES 2026-12-03 (no harness pin): both keys appear only when there is something to flag, so a summary of
    # one recorded harness version and B5 records keeps its bytes.
    mix = harnessMix(rows, contrasts)
    if mix:
        summary["harnessVersionMix"] = mix
        for c in contrasts:
            if c["id"] in mix["contrastsAcrossHarnesses"]:
                c["acrossHarnessVersions"] = True
    classes = recordEvidenceClasses(rows)
    if classes:
        summary["recordEvidenceClasses"] = classes
    # E2E findings F3 and F8: present only when there is something to say, so historical summaries keep their bytes
    study = proto.get("study") or {}
    if study.get("kind") == "qualification":
        summary["study"] = {"kind": "qualification", "subject": study.get("subject"), "authorization": study.get("authorization")}
    lb = launchedBy(rows, model)
    if lb:
        summary["launchedBy"] = lb
    nco = negativeControlOverride(expDir, rows, model)
    if nco:
        summary["negativeControlOverride"] = nco
    lines = [trialLine(r, table) for r in rows]
    if write:
        out = expDir / "analysis"
        common.writeJson(out / ("summary-%s.json" % model), summary)
        common.writeText(out / ("trials-%s.jsonl" % model),
                         "".join(json.dumps(x, sort_keys=True, ensure_ascii=False) + "\n" for x in lines))
        from . import report
        common.writeText(out / ("summary-%s.md" % model), report.render(summary))
    summary["trialLines"] = lines
    return summary

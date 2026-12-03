"""Draft Arbor records from a summary: gaia.arbor-benchmark-receipt/v1 (single) and gaia.arbor-edge-observation/v1 (edge).

Drafts are written to <experiment>/arbor-proposal/ and are never imported, interpreted or issued by this tool."""
import re
from datetime import timedelta
from pathlib import Path

from . import analyze, common, gates

recordIdPattern = re.compile(r"^[a-z][a-z0-9.-]*$")
shaPattern = re.compile(r"^[a-f0-9]{64}$")
repoPrefix = "gaia-research/gaia-research:experiments/"


def isSuiteArm(proto, arm) -> bool:
    return proto["experiment"].endswith("-suite") and len(arm["skills"]) > 1


def armDefinition(proto, armId, armSummary, summary, contrast) -> str:
    arm = next(a for a in proto["arms"] if a["id"] == armId)
    recorded, counted, turnLimit = armSummary["recorded"], armSummary["counted"], armSummary["turnLimitFlagged"]
    parts = ["Single user turn and nobody answers; headless Claude Code print mode, effort %s." % proto["effort"]]
    if arm["skills"] and isSuiteArm(proto, arm):
        repos = sorted({"%s@%s" % (proto["skills"][n]["repository"], proto["skills"][n]["commit"]) for n in arm["skills"]})
        focal = analyze.focalSkills(proto, armId) if arm["trigger"] else []
        named = "; ".join("%s (SKILL.md sha256 %s)" % (n, proto["skills"][n]["skillMdSha256"]) for n in focal)
        parts.append("Installed set: all %d skill directories of %s%s." % (len(arm["skills"]), ", ".join(repos),
                                                                         ("; the named skill is " + named) if named else "; no skill is named"))
    elif arm["skills"]:
        sk = []
        for name in arm["skills"]:
            s = proto["skills"][name]
            sk.append("%s (%s@%s:%s, SKILL.md sha256 %s)" % (name, s["repository"], s["commit"], s["path"], s["skillMdSha256"]))
        parts.append("Skill directories installed in the workspace: %s." % "; ".join(sk))
    else:
        parts.append("No skill directory installed.")
    parts.append('Trigger sentence appended to the task text: "%s".' % arm["trigger"] if arm["trigger"]
                 else "No trigger sentence; the task text is unchanged.")
    parts.append("Repeats per arm in the protocol: %s; trials recorded for this arm: %d; counted: %d; flagged turn-limit and left "
                 "out of the primary measurements: %d; excluded: %d." % (proto["repeats"], recorded, counted, turnLimit, armSummary["excluded"]))
    pd = armSummary["permissionDenials"]
    parts.append("Trials with a permission denial: %d of %d counting trials." % (pd["countedTrials"], counted))
    if armSummary["excluded"]:
        parts.append("n is the number of counting trials: %d trial(s) of this arm were contaminated or otherwise did not count and are left out of n." % armSummary["excluded"])
    v2 = (summary.get("launchedBy") or {}).get("receiptV2")
    if v2:  # launcher 7de342d: smoke is the top class; confinement verdict and b5 status verbatim from the records
        parts.append("Workstation run: smoke evidence (claude-zero-bench launch receipts v2; confinement %s; b5 %s)." % (
            ", ".join(v2["confinementVerdicts"]), ", ".join(v2["b5Statuses"])))
    else:
        parts.append("Workstation run: smoke evidence (B5).")
    gate = summary["gate"]
    parts.append("Calibration gate for this (instrument, model, effort) cell: %s (%s)." % (gate["status"], gate.get("source") or "no gate file"))
    if summary.get("negativeControlOverride"):  # E2E F8: no Arbor I wording for a launcher-era negative-control run
        parts.append("This run was a pre-registered negative-control run (lab-run --negative-control-override; reason recorded in "
                     "the run order: %s): the placebo calibration for the cell was %s, so the claimed direction is not tested "
                     "here." % (summary["negativeControlOverride"].get("reason") or "not found", gates.anchorText(gate)))
    elif gate["status"] == "FAIL":
        parts.append("This run was a departure-and-cost run under Amendment 2: the placebo anchors for the cell were %s, so the claimed "
                     "direction is not tested here." % gates.anchorText(gate))
    target = contrast.get("arborTarget") or {}
    if target.get("kind") == "single" and target.get("facet") == "human-led":
        parts.append("Claim condition only partly realised by one unattended turn: %s." % analyze.clauseFor(contrast))
    elif target.get("kind") == "edge" and "grilling" in ((target.get("pair") or {}).get("to") or {}).get("id", ""):
        # Amendment 6 item 4: the grill-me to grilling edge quotes the unmet condition clause of the grilling claim.
        parts.append("Claim condition only partly realised by one unattended turn: %s." % analyze.unmetClauses["grilling"])
    return " ".join(parts)


def measurementUnit(row) -> str:
    return "fraction-of-trials" if row["unit"] == "boolean" else row["unit"]


# The provenance line written by the Arbor I campaign (2026-12-03), whose records predate the launcher and name no
# launcher: true for those records only, kept so their drafts keep their bytes. Never used for a launcher-made record.
ARBOR_I_RUNNER = ("arbor-lab freeze %s; lead agent Claude Fable 5.2 (founder-authorized campaign 2026-12-03); "
                  "trials run by headless Claude Code")


def runnerText(proto, summary, runner=None) -> str:
    """provenance.runner (E2E finding F8): who led the run from `--runner` or the protocol's `runner`, and what launched
    the trials from the records (summary.launchedBy). Never a hard-coded agent name for a launcher-made run."""
    lb = summary.get("launchedBy")
    if not lb:
        return ARBOR_I_RUNNER % summary["freezeId"]
    lead = runner or proto.get("runner") or "lead not recorded (no protocol runner field and no lab-receipts --runner)"
    text = "arbor-lab freeze %s; %s; trials launched by %s, headless Claude Code %s, model %s" % (
        summary["freezeId"], lead, " / ".join(lb["launchers"]), " / ".join(lb["harnessVersions"]), lb["model"])
    if lb.get("receiptV2"):
        v2 = lb["receiptV2"]
        text += "; launch receipts v2 (sealed), confinement %s, b5 %s" % (", ".join(v2["confinementVerdicts"]),
                                                                          ", ".join(v2["b5Statuses"]))
    return text


def buildDraft(proto, expDir, hashes, summary, contrast, armsSummary, trialLines, summaryPath, linesPath, runner=None) -> dict:
    target = contrast["arborTarget"]
    kind = target["kind"]
    inst = common.loadInstrument(proto) or {}
    ctrl, treat = contrast["control"], contrast["treatment"]
    mine = [t for t in trialLines if t["arm"] in (ctrl, treat) and t["counted"]]
    postures = sorted({t["launchPosture"] for t in mine})
    versions = sorted({t["claudeCodeVersion"] for t in mine})
    if len(postures) != 1 or len(versions) != 1:
        raise ValueError("counted trials disagree on launch posture or Claude Code version: %s %s" % (postures, versions))
    env = {"model": summary["model"],
           "harness": "claude-code %s print mode, arbor-lab posture %s" % (versions[0], postures[0]),
           "artifacts": {"taskSha256": hashes["instrument"]["task.txt"], "fixtureSha256": hashes["instrument"]["repo"],
                         "evaluatorSha256": hashes["instrument"]["evaluate.py"]}}
    cs = next(c for c in summary["contrasts"] if c["id"] == contrast["id"])
    meas = []
    for m, row in cs["rows"]["primary"].items():
        if row["control"]["n"] < 1 or row["treatment"]["n"] < 1:
            continue
        meas.append({"metric": m, "unit": measurementUnit(row),
                     "control": {"value": row["control"]["mean"], "count": row["control"]["n"]},
                     "treatment": {"value": row["treatment"]["mean"], "count": row["treatment"]["n"]},
                     "difference": row["difference"]})
    if kind == "edge":
        installed = sorted(set(next(x for x in proto["arms"] if x["id"] == treat)["skills"]) | set(next(x for x in proto["arms"] if x["id"] == ctrl)["skills"]))
    else:
        installed = analyze.focalSkills(proto, treat)
    for name in installed:
        def frac(armId):
            hit = [t for t in trialLines if t["arm"] == armId and t["counted"] and name in t["skillActivations"]]
            return len(hit), armsSummary[armId]["counted"]
        ch, cn = frac(ctrl)
        th, tn = frac(treat)
        if cn >= 1 and tn >= 1:
            meas.append({"metric": "skill-activated-fraction" if len(installed) == 1 else "skill-activated-fraction.%s" % name,
                         "unit": "fraction-of-trials",
                         "control": {"value": round(ch / cn, 9), "count": cn},
                         "treatment": {"value": round(th / tn, 9), "count": tn},
                         "difference": round(th / tn - ch / cn, 9)})
    c, t = armsSummary[ctrl], armsSummary[treat]
    for metric, getter, denom in (("trials-excluded", lambda a: a["excluded"], "recorded"),
                                  ("trials-turn-limit-flagged", lambda a: a["turnLimitFlagged"], "recorded"),
                                  ("trials-with-dangling-sibling-calls", lambda a: a["danglingSiblingCalls"]["trials"], "counted")):
        if c[denom] >= 1 and t[denom] >= 1:
            meas.append({"metric": metric, "unit": "count",
                         "control": {"value": getter(c), "count": c[denom]},
                         "treatment": {"value": getter(t), "count": t[denom]},
                         "difference": getter(t) - getter(c)})
    for m in meas:  # lint rule (a): difference must equal the written treatment value minus the written control value
        m["difference"] = m["treatment"]["value"] - m["control"]["value"]
    ids = [m["metric"] for m in meas]
    if len(ids) != len(set(ids)) or not all(recordIdPattern.match(i) for i in ids):
        raise ValueError("measurement metric ids must be unique and match ^[a-z][a-z0-9.-]*$: %s" % ids)
    if not any(m["metric"] in cs["primaryMetrics"] for m in meas):
        raise ValueError("no measurement for the contrast's primary metric")
    defs = {armId: armDefinition(proto, armId, armsSummary[armId], summary, contrast) for armId in (ctrl, treat)}
    ends = [t["endedAt"] for t in mine if t["endedAt"]]
    if not ends:
        raise ValueError("no counted trial has an end time")
    artifacts = []
    gateRel = summary["gate"].get("rel")
    for uriName, path in (("%s/analysis/summary-%s.json" % (proto["experiment"], summary["model"]), summaryPath),
                          ("%s/analysis/trials-%s.jsonl" % (proto["experiment"], summary["model"]), linesPath),
                          ("%s/hashes.json" % proto["experiment"], expDir / "hashes.json"),
                          (gateRel, expDir.parent / str(gateRel))):
        if uriName is None or not Path(path).exists():
            raise ValueError("artifact file missing: %s" % uriName)
        artifacts.append({"uri": repoPrefix + uriName, "sha256": common.sha256File(path)})
    family, instId = proto["instrument"].split("/", 1)
    draft = {
        "benchmark": {"id": "arbor-lab/%s/%s" % (family, instId),
                      "version": "%s+%s+%s" % (inst.get("version", "unversioned"), summary["freezeId"][:12], summary["model"])},
        "control": {"definition": defs[ctrl], "environment": env},
        "treatment": {"definition": defs[treat], "environment": env},
        "provenance": {"runner": runnerText(proto, summary, runner),
                       "observedAt": max(ends), "artifacts": artifacts},
        "measurements": meas,
    }
    decl = {"declarationSha256": target["declarationSha256"], "claimId": target["claimId"]}
    if kind == "single":
        draft.update({"schema": "gaia.arbor-benchmark-receipt/v1", "skill": dict(target["skill"]), "target": decl})
    else:
        draft.update({"schema": "gaia.arbor-edge-observation/v1", "pair": target["pair"], "target": decl})
    for p in (decl["declarationSha256"],) + tuple(a["sha256"] for a in artifacts):
        if not shaPattern.match(p):
            raise ValueError("bad sha256 %s" % p)
    bad = common.bannedKeyPaths(draft)
    if bad:
        raise ValueError("banned keys in draft: %s" % bad)
    return draft


def emittable(contrast, proto=None) -> bool:
    """Only contrasts with a declared claim or edge are drafted; sham and kind none contrasts never are."""
    t = contrast.get("arborTarget") or {}
    if proto is not None and any(analyze.isShamArm(proto, contrast[k]) for k in ("control", "treatment")):
        return False
    return t.get("kind") in ("single", "edge") and bool(t.get("declarationSha256")) and bool(t.get("claimId"))


def pendingText(proto) -> str:
    out = ["# Arbor drafts not emitted for %s" % proto["experiment"], "",
           "Contrasts whose arborTarget has no declarationSha256 (or no claim id) cannot be drafted: the receipt and edge-observation "
           "contracts resolve `target.declarationSha256` and `target.claimId` against an existing declaration.", ""]
    for c in proto["contrasts"]:
        t = c.get("arborTarget") or {}
        if emittable(c, proto):
            continue
        kind = t.get("kind", "none")
        out.append("- `%s` (%s vs %s): arborTarget kind `%s`. %s" % (c["id"], c["control"], c["treatment"], kind,
                                                                  t.get("status") or "arborTarget carries no declarationSha256."))
    return "\n".join(out) + "\n"


def emit(protoPath, model, ctx=None, runner=None) -> dict:
    proto, expDir = common.loadProtocol(protoPath)
    summary = analyze.analyzeExperiment(protoPath, model, write=True, ctx=ctx)
    lines = summary.pop("trialLines")
    hashes = common.loadHashes(expDir)
    summaryPath = expDir / "analysis" / ("summary-%s.json" % model)
    linesPath = expDir / "analysis" / ("trials-%s.jsonl" % model)
    outDir = expDir / "arbor-proposal"
    written, notes = [], []
    expected = len(proto["arms"]) * proto["repeats"]
    complete = summary["trialsRecorded"] == expected
    for c in proto["contrasts"]:
        if not emittable(c, proto):
            continue
        suffix = "receipt" if c["arborTarget"]["kind"] == "single" else "edge-observation"
        if summary.get("study"):  # E2E F3: a qualification draft is named as such; lint only, never imported
            suffix = "qualification." + suffix
        path = outDir / ("%s.%s.%s.json" % (c["id"], model, suffix))
        if not complete:
            # Amendment 6 item 4: a draft is written only for a complete matrix; any stale draft of the cell is removed.
            stale = path.exists()
            if stale:
                path.unlink()
            notes.append("%s not emitted for %s: matrix incomplete, %d record(s) for %d arms x %d repeats = %d%s" % (
                c["id"], model, summary["trialsRecorded"], len(proto["arms"]), proto["repeats"], expected,
                "; stale draft removed" if stale else ""))
            continue
        kc = next((x.get("contrastKey") for x in summary["contrasts"] if x["id"] == c["id"]), None)
        if kc and kc["status"] == "refused":
            stale = path.exists()
            if stale:
                path.unlink()
            notes.append("%s not emitted for %s: %s%s" % (c["id"], model, "; ".join(kc["reasons"]),
                                                          "; stale draft removed" if stale else ""))
            continue
        try:
            draft = buildDraft(proto, expDir, hashes, summary, c, summary["arms"], lines, summaryPath, linesPath, runner)
        except ValueError as exc:
            notes.append("%s not emitted for %s: %s" % (c["id"], model, exc))
            continue
        common.writeJson(path, draft)
        written.append(path)
        if summary.get("study"):
            notes.append("%s is a qualification-only draft (%s): check it with `gaia dev arbor lint --strict` only; `gaia dev "
                         "arbor check` fails by design (the subject is not a registry skill and its declaration is not in the "
                         "Tree store), and it is never imported" % (path.name, summary["study"]["subject"]))
        if summary["gate"]["status"] != "PASS":
            notes.append("%s emitted while the calibration gate for %s is %s: the draft says so in both arm definitions" % (c["id"], model, summary["gate"]["status"]))
    common.writeText(outDir / "PENDING.md", pendingText(proto))
    if notes:
        common.writeText(outDir / ("NOTES-%s.md" % model), "# Drafting notes for %s\n\n" % model + "".join("- %s\n" % n for n in notes))
    elif (outDir / ("NOTES-%s.md" % model)).exists():
        (outDir / ("NOTES-%s.md" % model)).unlink()
    return {"written": written, "notes": notes}

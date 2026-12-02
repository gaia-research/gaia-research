"""Campaign roll-up: one table from the per-experiment summaries and gate files (tools/lab-rollup)."""
import json
from pathlib import Path

from . import analyze, common, gates, joint

rollupSchema = "gaia-research/arbor-lab/rollup/v1"


def fmt(v):
    if v is None:
        return "missing"
    if isinstance(v, float):
        return "%.6g" % v
    return str(v)


def experimentDirs(expsDir, prefix):
    return [d for d in sorted(Path(expsDir).iterdir()) if d.is_dir() and d.name.startswith(prefix) and (d / "protocol.json").exists()
            and not d.name.startswith("archive-")]


def armCells(summary, proto) -> dict:
    """Per arm: n counting, primary endpoint mean and count, joint endpoint, activation, mean turns, output tokens and list cost."""
    primaries = []
    for c in proto["contrasts"]:
        for m in c.get("primary", []):
            if m not in primaries:
                primaries.append(m)
    jn = (summary.get("jointEndpoint") or {}).get("id")
    out = {}
    for armId, a in summary["arms"].items():
        m = a["metrics"]
        cell = {"recorded": a["recorded"], "counted": a["counted"], "excluded": a["excluded"], "turnLimitFlagged": a["turnLimitFlagged"],
                "primaryEndpoints": {p: m[p]["primary"] for p in primaries if p in m},
                "jointEndpoint": ({jn: m[jn]["primary"]} if jn and jn in m else None),
                "activation": {s: "%d of %d" % (v["activated"], v["of"]) for s, v in a["activation"].items()},
                "anySkillActivation": "%d of %d" % (a["anySkillActivation"], a["counted"]),
                "meanNumTurns": m["num-turns"]["primary"]["mean"], "meanTokensOutput": m["tokens-output"]["primary"]["mean"],
                "meanListCostUsd": m["list-cost-usd"]["primary"]["mean"],
                "danglingSiblingTrials": a["danglingSiblingCalls"]["trials"]}
        out[armId] = cell
    return out


def build(expsDir, prefix="arbor-i-") -> dict:
    rows, totals = [], {"trialsRecorded": 0, "trialsCounted": 0, "turnLimit": 0, "excludedByClass": {}}
    for d in experimentDirs(expsDir, prefix):
        proto = common.readJson(d / "protocol.json")
        for model in proto["models"]:
            gate = gates.gateInfo(d, proto, model)
            row = {"experiment": proto["experiment"], "model": model, "effort": proto.get("effort"), "instrument": proto["instrument"],
                   "gate": {"status": gate["status"], "source": gate.get("source"), "anchors": gate.get("anchors")},
                   "matrix": False, "arms": None, "contrasts": None}
            sf = d / "analysis" / ("summary-%s.json" % model)
            if sf.exists():
                s = common.readJson(sf)
                if s["trialsRecorded"] > 0:
                    row["matrix"] = True
                    row["trialsRecorded"], row["trialsCounted"], row["trialsTurnLimit"] = s["trialsRecorded"], s["trialsCounted"], s["trialsTurnLimit"]
                    row["excludedByClass"] = s["trialsExcludedByClass"]
                    row["departureAndCostRun"] = s["departureAndCostRun"]
                    row["arms"] = armCells(s, proto)
                    row["contrasts"] = []
                    for c in s["contrasts"]:
                        prim = c["primaryMetrics"][0] if c["primaryMetrics"] else None
                        rp = c["rows"]["primary"].get(prim) if prim else None
                        rs = c["rows"]["sensitivity"].get(prim) if prim else None
                        row["contrasts"].append({
                            "id": c["id"], "control": c["control"], "treatment": c["treatment"], "primaryEndpoint": prim,
                            "difference": rp["difference"] if rp else None, "interval90": rp["interval90"] if rp else None,
                            "word": rp["word"] if rp else None, "sensitivityWord": rs["word"] if rs else None,
                            "label": c.get("claimDirectionLabel"), "arborTargetKind": c.get("arborTargetKind")})
                    totals["trialsRecorded"] += s["trialsRecorded"]
                    totals["trialsCounted"] += s["trialsCounted"]
                    totals["turnLimit"] += s["trialsTurnLimit"]
                    for k, v in s["trialsExcludedByClass"].items():
                        totals["excludedByClass"][k] = totals["excludedByClass"].get(k, 0) + v
            rows.append(row)
    return {"schema": rollupSchema, "evidenceClass": common.evidenceClass, "rows": rows, "totals": totals}


def render(r) -> str:
    out = ["Evidence class: workstation smoke evidence (B5). A table of what was run and measured on one workstation; no Arbor stamp is issued or proposed.", "",
           "# Arbor I roll-up", "",
           "Totals: trials run %d, counted %d, flagged turn-limit %d, excluded by class: %s." % (
               r["totals"]["trialsRecorded"], r["totals"]["trialsCounted"], r["totals"]["turnLimit"],
               ", ".join("%s %d" % kv for kv in sorted(r["totals"]["excludedByClass"].items())) or "none"), "",
           "## Gate outcomes and matrix status per (experiment, model, effort)", "",
           "| experiment | model | effort | instrument | gate | gate source | four anchors | matrix |", "|---|---|---|---|---|---|---|---|"]
    for x in r["rows"]:
        a = x["gate"]["anchors"]
        out.append("| %s | %s | %s | %s | %s | %s | %s | %s |" % (
            x["experiment"], x["model"], fmt(x["effort"]), x["instrument"], x["gate"]["status"], x["gate"].get("source") or "none",
            ("%s: %s" % (a["metric"], ", ".join(fmt(v) for v in a["values"]))) if a else "none",
            ("run (%d recorded, %d counted)%s" % (x["trialsRecorded"], x["trialsCounted"], ", departure-and-cost run" if x.get("departureAndCostRun") else "")) if x["matrix"] else "none"))
    for x in r["rows"]:
        if not x["matrix"]:
            continue
        out += ["", "## %s, %s, effort %s" % (x["experiment"], x["model"], fmt(x["effort"])), "",
                "Gate %s (%s). Excluded by class: %s. Turn-limit flagged: %d." % (
                    x["gate"]["status"], x["gate"].get("source") or "none", ", ".join("%s %d" % kv for kv in sorted(x["excludedByClass"].items())) or "none", x["trialsTurnLimit"]), "",
                "| arm | counting | primary endpoint (n, mean, count) | joint endpoint | activation | mean turns | mean output tokens | mean list cost usd |", "|---|---|---|---|---|---|---|---|"]
        for armId, c in x["arms"].items():
            prim = "; ".join("%s n=%d mean=%s%s" % (k, v["n"], fmt(v["mean"]), (" count=%s" % v["count"]) if "count" in v else "") for k, v in c["primaryEndpoints"].items())
            jt = "; ".join("%s n=%d mean=%s count=%s" % (k, v["n"], fmt(v["mean"]), v.get("count")) for k, v in (c["jointEndpoint"] or {}).items()) or "none"
            act = "; ".join("%s %s" % kv for kv in c["activation"].items()) or c["anySkillActivation"] + " any Skill call"
            out.append("| %s | %d | %s | %s | %s | %s | %s | %s |" % (armId, c["counted"], prim or "none", jt, act, fmt(c["meanNumTurns"]),
                                                                        fmt(c["meanTokensOutput"]), fmt(c["meanListCostUsd"])))
        out += ["", "| contrast | primary endpoint | difference | 90% interval | word (primary row) | word (sensitivity row) | label |", "|---|---|---|---|---|---|---|"]
        for c in x["contrasts"]:
            out.append("| %s (%s vs %s) | %s | %s | %s | %s | %s | %s |" % (
                c["id"], c["treatment"], c["control"], fmt(c["primaryEndpoint"]), fmt(c["difference"]),
                ("[%s, %s]" % tuple(fmt(v) for v in c["interval90"])) if c["interval90"] else "missing", fmt(c["word"]), fmt(c["sensitivityWord"]), c["label"] or "none"))
    return "\n".join(out).rstrip() + "\n"


def write(expsDir, prefix="arbor-i-") -> list:
    r = build(expsDir, prefix)
    outDir = Path(expsDir) / "arbor-i-campaign" / "results"
    common.writeJson(outDir / "rollup.json", r)
    common.writeText(outDir / "rollup.md", render(r))
    return [outDir / "rollup.json", outDir / "rollup.md"], r

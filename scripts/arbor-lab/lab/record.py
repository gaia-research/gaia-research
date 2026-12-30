"""Assemble the compact trial record (schema gaia-research/arbor-lab/trial/v1)."""
from . import bench, classify, paths

SCHEMA = "gaia-research/arbor-lab/trial/v2"
# Launch fields of a record whose trial never reached the launcher (a setup failure before the launch request).
NO_LAUNCH = {"launcher": None, "launchReceipt": None, "harnessVersion": None, "harnessBinarySha256": None, "launchContrast": None,
             "isolation": {"status": None, "contaminationStatus": None, "tmpdirPrivate": False, "checks": None,
                           "confinementStatus": None, "confinementBackend": None,
                           "verified": False, "reasons": ["the trial never reached the launcher"]}}
COST_NOTE = "notional list price from the CLI result event; not a charge on the subscription"


def _tok(usage, key):
    v = (usage or {}).get(key)
    return v if isinstance(v, (int, float)) and not isinstance(v, bool) else None


def reportedModel(init: dict, res):
    keys = list(((res or {}).get("modelUsage") or {}).keys())
    if len(keys) == 1:
        return keys[0]
    return init.get("model") or (keys[0] if keys else None)


def build(*, trialId, experiment, tag, model, effort, arm, trigger, freezeId, posture, gate, installed, init, res,
          run, events, score, failureClass, failureDetail, rawSha, endpoints, denialSplit=None, launchInfo=None) -> dict:
    usage = (res or {}).get("usage") or {}
    rec = {
        "schema": SCHEMA, "trialId": trialId, "experiment": experiment, "tag": tag,
        "model": model, "modelReported": reportedModel(init, res), "effort": effort, "arm": arm,
        "skills": installed, "trigger": trigger, "freezeId": freezeId,
        "claudeCodeVersion": init.get("claude_code_version"),
        "startedAt": run["startedAt"], "wallSeconds": run["wallSeconds"], "exitCode": run["exitCode"],
        "timedOut": run["timedOut"], "numTurns": (res or {}).get("num_turns"),
        "usage": {"input": _tok(usage, "input_tokens"), "output": _tok(usage, "output_tokens"),
                  "cacheCreation": _tok(usage, "cache_creation_input_tokens"),
                  "cacheRead": _tok(usage, "cache_read_input_tokens")},
        "listCostUsd": (res or {}).get("total_cost_usd"), "listCostNote": COST_NOTE,
        "skillActivations": events["skillActivations"], "initSkills": events["init"]["skills"],
        "permissionDenials": (res or {}).get("permission_denials") or [],
        "failureClass": failureClass, "failureDetail": failureDetail,
        "countsInComparison": classify.countsInComparison(failureClass),
        "endpoints": endpoints, "rawStreamSha256": rawSha, "launchPosture": posture, "gate": gate,
        "evidenceClass": paths.EVIDENCE_CLASS,
        "permissionDenialSplit": denialSplit or {"posture": [], "construct": []},
    }
    rec.update(launchInfo or NO_LAUNCH)
    rec["evidenceClass"] = bench.evidenceClassFor(rec)  # derived from the receipt's verdicts (trial/v2)
    return rec

"""Calibration gate rules (pure functions)."""
from datetime import datetime, timezone

from . import paths

SCHEMA = "gaia-research/arbor-lab/gate/v1"


def ruleText(rule: dict, metric: str, n: int) -> str:
    if rule["type"] == "count-with-value":
        return (f"Over {n} placebo-arm calibration runs, the number of runs with {metric} == {rule['value']!r} "
                f"must be at least {rule['min']} and at most {rule['max']}. Runs with a null value or an excluded "
                f"fault class cannot count; fewer than {n} counted runs is a FAIL.")
    return (f"Over {n} placebo-arm calibration runs, the mean of {metric} must lie in [{rule['lo']}, {rule['hi']}]. "
            f"Runs with a null value or an excluded fault class cannot count; fewer than {n} counted runs is a FAIL.")


def evaluate(rule: dict, runs: list, n: int):
    """runs: [{trialId, value, counted, failureClass}]. Returns (status, reasons)."""
    reasons = []
    counted = [r for r in runs if r["counted"]]
    nulls = [r["trialId"] for r in counted if r["value"] is None]
    good = [r for r in counted if r["value"] is not None]
    if len(counted) < n:
        reasons.append(f"only {len(counted)} of {n} runs are countable")
    if nulls:
        reasons.append(f"null endpoint in {nulls}")
    if reasons:
        return "FAIL", reasons
    if rule["type"] == "count-with-value":
        k = sum(1 for r in good if r["value"] == rule["value"])
        if not (rule["min"] <= k <= rule["max"]):
            reasons.append(f"count of value {rule['value']!r} is {k}, outside [{rule['min']}, {rule['max']}]")
    else:
        vals = [float(r["value"]) for r in good]
        mean = sum(vals) / len(vals) if vals else float("nan")
        if not (rule["lo"] <= mean <= rule["hi"]):
            reasons.append(f"mean {mean:.4f} is outside [{rule['lo']}, {rule['hi']}]")
    return ("FAIL" if reasons else "PASS"), reasons


def receipt(experiment, model, freezeId, cal: dict, runs: list) -> dict:
    status, reasons = evaluate(cal["rule"], runs, cal["n"])
    return {"schema": SCHEMA, "experiment": experiment, "model": model, "freezeId": freezeId, "status": status, "evidenceClass": paths.EVIDENCE_CLASS,
            "ruleText": ruleText(cal["rule"], cal["metric"], cal["n"]), "rule": cal["rule"], "metric": cal["metric"],
            "n": cal["n"], "runs": runs, "reasons": reasons,
            "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}

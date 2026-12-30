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


def refusalReason(cls) -> str:
    """The gate reason for a non-informative class. It describes what lab-run will do, not the model: gate files
    written before 2026-12-04 say "treatment arms refuse" and keep their bytes."""
    return (f"suitability class {cls}: lab-run will refuse the treatment arms (arms with skills) for this cell; only a "
            "pre-registered --negative-control-override runs them")


def receipt(experiment, model, freezeId, cal: dict, runs: list, suit=None, evidenceClass=None) -> dict:
    """Gate receipt. With a suitability block (launcher-made calibrations) the status is PASS only when the protocol's
    calibration rule passes AND the suitability class is informative; the class is recorded either way."""
    status, reasons = evaluate(cal["rule"], runs, cal["n"])
    out = {"schema": SCHEMA, "experiment": experiment, "model": model, "freezeId": freezeId, "status": status,
           "evidenceClass": evidenceClass or paths.EVIDENCE_CLASS,
           "ruleText": ruleText(cal["rule"], cal["metric"], cal["n"]), "rule": cal["rule"], "metric": cal["metric"],
           "n": cal["n"], "runs": runs, "reasons": reasons,
           "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
    if suit is not None:
        out["suitability"] = suit
        if suit["class"] != "informative":
            out["status"] = "FAIL"
            out["reasons"] = reasons + [refusalReason(suit["class"])]
    return out

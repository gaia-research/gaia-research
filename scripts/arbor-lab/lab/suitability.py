"""Fixture suitability: classify a calibration before any treatment spend (pure functions, standard library only).

Every calibration ends in exactly one of four classes. The rule is fixed by the protocol's `suitability` block, which is
part of the freeze, so it is fixed before the first calibration run.

  invalid       the instrument or its anchors are broken, a calibration run is a harness, launch, posture or isolation
                fault or is contaminated, a value is missing, or the evaluator disagrees with itself on a re-check
  saturated     the baseline sits at the ceiling or floor: every counted value equals the same bound of the range, or the
                baseline's 90% interval lies wholly outside the discriminating band
  inconclusive  calibration cannot decide at the planned n: the interval straddles a band edge, or the 90% half-width of
                a treatment-minus-control difference at the planned n per arm is not smaller than the minimum difference
  informative   the baseline's 90% interval lies wholly inside the discriminating band (headroom both ways) and the planned
                n can resolve the minimum difference at the baseline's own variance

Band: `suitability.band` when given, else [range low + minimum difference, range high - minimum difference], so an
informative baseline leaves room for a difference of the declared size in either direction. Interval: Wilson score
interval (z = 1.645) for a 0/1 metric; otherwise a percentile bootstrap of the mean (10,000 resamples, seed 20261203, the
500th and 9,500th sorted means). Half-width at the planned n: 1.645 * sqrt(2 * v / plannedN), v = p(1 - p) for a 0/1 metric
(p clipped to [1/(2n), 1 - 1/(2n)]), else the sample variance."""
import math
import random

CLASSES = ("invalid", "saturated", "inconclusive", "informative")
Z90 = 1.645
RESAMPLES = 10000
SEED = 20261203


def band(spec) -> list:
    if spec.get("band"):
        return [float(spec["band"][0]), float(spec["band"][1])]
    lo, hi = spec["range"]
    d = spec["minimumDifference"]
    return [lo + d, hi - d]


def validateSpec(spec, calibration, repeats) -> list:
    """Problems with a protocol's suitability block (empty when valid)."""
    errs = []
    for k in ("metric", "range", "minimumDifference", "plannedN"):
        if k not in spec:
            errs.append(f"suitability.{k} is required")
    if errs:
        return errs
    if spec["metric"] != calibration.get("metric"):
        errs.append("suitability.metric must equal calibration.metric")
    lo, hi = spec["range"][0], spec["range"][1]
    if not lo < hi:
        errs.append("suitability.range must be [low, high] with low < high")
    if not (isinstance(spec["minimumDifference"], (int, float)) and spec["minimumDifference"] > 0):
        errs.append("suitability.minimumDifference must be a positive number")
    if spec["plannedN"] != repeats:
        errs.append("suitability.plannedN must equal the protocol's repeats")
    if not errs:
        b = band(spec)
        if not (lo <= b[0] < b[1] <= hi):
            errs.append(f"suitability band {b} must lie inside the range and be non-empty")
    if "negativeControl" in spec and not isinstance(spec["negativeControl"], bool):
        errs.append("suitability.negativeControl must be true or false")
    return errs


def isBinary(spec, values) -> bool:
    return list(spec["range"]) == [0, 1] and all(v in (0, 1) for v in values)


def wilson(k, n, z=Z90):
    p = k / n
    den = 1 + z * z / n
    mid = (p + z * z / (2 * n)) / den
    half = z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den
    return [max(0.0, mid - half), min(1.0, mid + half)]


def bootstrapMean(values):
    rng = random.Random(SEED)
    n = len(values)
    means = sorted(sum(values[int(rng.random() * n)] for _ in range(n)) / n for _ in range(RESAMPLES))
    return [means[round(0.05 * RESAMPLES) - 1], means[RESAMPLES - round(0.05 * RESAMPLES) - 1]]


def ruleText(spec) -> str:
    b = band(spec)
    return (f"Suitability of {spec['metric']} over range {list(spec['range'])}: discriminating band {b}, minimum difference "
            f"{spec['minimumDifference']}, planned n {spec['plannedN']} per arm. invalid on any fault, contamination, "
            "unverified isolation, missing value or evaluator disagreement; saturated when every counted value equals one "
            "bound or the baseline's 90% interval lies wholly outside the band; informative when the interval lies wholly "
            "inside the band and the 90% half-width of a difference at the planned n is below the minimum difference; "
            "otherwise inconclusive.")


def classify(spec, runs, n) -> dict:
    """runs: [{trialId, value, counted, failureClass, isolationVerified, evaluatorAgrees}]. Returns the suitability block
    for the gate file: {class, reasons, ruleText, band, baseline, halfWidthAtPlannedN}."""
    out = {"class": None, "reasons": [], "ruleText": ruleText(spec), "band": band(spec),
           "range": list(spec["range"]), "minimumDifference": spec["minimumDifference"], "plannedN": spec["plannedN"],
           "negativeControl": bool(spec.get("negativeControl")), "baseline": None, "halfWidthAtPlannedN": None}
    why = out["reasons"]
    for r in runs:
        if not r.get("counted"):
            why.append(f"{r['trialId']}: excluded fault class {r.get('failureClass')}")
        elif r.get("isolationVerified") is False:
            why.append(f"{r['trialId']}: launch isolation not verified")
        if r.get("counted") and r.get("value") is None:
            why.append(f"{r['trialId']}: the instrument returned no value for {spec['metric']}")
        if r.get("evaluatorAgrees") is False:
            why.append(f"{r['trialId']}: the evaluator disagreed with itself on a re-check of the same workspace")
    if len(runs) < n:
        why.append(f"only {len(runs)} of {n} calibration runs on record")
    if why:
        out["class"] = "invalid"
        return out
    values = [float(r["value"]) for r in runs]
    lo, hi = spec["range"]
    b = out["band"]
    mean = sum(values) / len(values)
    if isBinary(spec, values):
        interval = wilson(int(sum(values)), len(values))
        p = min(max(mean, 1 / (2 * len(values))), 1 - 1 / (2 * len(values)))
        var = p * (1 - p)
    else:
        interval = bootstrapMean(values)
        var = sum((v - mean) ** 2 for v in values) / (len(values) - 1) if len(values) > 1 else 0.0
    half = Z90 * math.sqrt(2 * var / spec["plannedN"])
    out["baseline"] = {"n": len(values), "mean": round(mean, 9), "interval": [round(x, 9) for x in interval]}
    out["halfWidthAtPlannedN"] = round(half, 9)
    if all(v == lo for v in values) or all(v == hi for v in values):
        out["class"] = "saturated"
        why.append(f"every counted value equals the {'low' if values[0] == lo else 'high'} bound of the range")
    elif interval[1] < b[0] or interval[0] > b[1]:
        out["class"] = "saturated"
        why.append("the baseline's 90% interval lies wholly outside the discriminating band")
    elif not (b[0] <= interval[0] and interval[1] <= b[1]):
        out["class"] = "inconclusive"
        why.append("the baseline's 90% interval straddles an edge of the discriminating band")
    elif half >= spec["minimumDifference"]:
        out["class"] = "inconclusive"
        why.append("at the planned n the 90% half-width of a difference is not below the minimum difference: raise "
                   "the planned n or the minimum difference before any treatment arm")
    else:
        out["class"] = "informative"
    return out


def retrospective(anchorValues, counted, status, bounds) -> dict:
    """Label for a calibration made before suitability blocks existed (Arbor I, 2026-12-02/03). No band or minimum
    difference was fixed before those calibrations, so `informative` cannot be established after the fact: the best
    such a cell can be is `inconclusive`. invalid: gate absent or stale, or an anchor missing or not counted. saturated:
    every anchor value equals one bound of a bounded endpoint. Otherwise inconclusive."""
    why = []
    if status not in ("PASS", "FAIL"):
        why.append(f"gate status {status}")
    if not anchorValues:
        why.append("no anchor values on record")
    if any(v is None for v in anchorValues or []) or not all(counted or []):
        why.append("an anchor value is missing or its run did not count")
    if why:
        return {"class": "invalid", "basis": "retrospective", "reasons": why}
    if bounds and (all(v == bounds[0] for v in anchorValues) or all(v == bounds[1] for v in anchorValues)):
        return {"class": "saturated", "basis": "retrospective",
                "reasons": ["every anchor value equals one bound of the endpoint's range"]}
    return {"class": "inconclusive", "basis": "retrospective",
            "reasons": ["no discriminating band or minimum difference was fixed before this calibration"]}

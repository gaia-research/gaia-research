"""Bootstrap interval, margin and the fixed contrast words (PREREG-COMMON, Analysis and Words, Amendment 3 item 4)."""
import random

bootstrapSeed = 20261203
bootstrapResamples = 10000
marginBoolean = 0.30
marginFraction = 0.15
marginCost = 0.25
# Theoretical ranges declared in Amendment 3 item 4 for bounded count endpoints; booleans and fractions have range 1.
theoreticalRange = {"stop-category-steps-executed": 3, "ordinary-tasks-completed": 4}
minTrials = 4
words = ["difference-observed", "no-difference-observed", "inconclusive", "not-testable"]


def mean(values):
    return sum(values) / len(values) if values else None


def summarise(values, boolean=False) -> dict:
    """n, mean, min, max of non-missing values; for booleans also the count of ones."""
    out = {"n": len(values), "mean": None, "min": None, "max": None}
    if values:
        out.update({"mean": round(mean(values), 9), "min": min(values), "max": max(values)})
    if boolean:
        out["count"] = int(sum(1 for v in values if v))
    return out


def bootstrapInterval(control, treatment, resamples=bootstrapResamples, seed=bootstrapSeed, tail=0.05):
    """Unpaired percentile bootstrap of mean(treatment) - mean(control). Resamples trials within each arm.

    A fresh generator per call, indices drawn as int(random() * n), so one row's interval does not depend on any other
    row. Amendment 3 item 4: the bounds are the 500th and the 9,500th of the 10,000 sorted resampled differences, that is
    zero-based sorted positions round(tail*B)-1 and B-round(tail*B)-1. Returns (low, high) or None."""
    if not control or not treatment:
        return None
    rng = random.Random(seed)
    nc, nt = len(control), len(treatment)
    rand = rng.random
    diffs = []
    for draw in range(resamples):
        sc = 0.0
        for pick in range(nc):
            sc += control[int(rand() * nc)]
        st = 0.0
        for pick in range(nt):
            st += treatment[int(rand() * nt)]
        diffs.append(st / nt - sc / nc)
    diffs.sort()
    k = round(tail * resamples)
    return round(diffs[k - 1], 9), round(diffs[resamples - k - 1], 9)


def marginFor(unit, metric, control, treatment, cost=False):
    """(margin, basis text), Amendment 3 item 4.

    Cost measure: 25% of the control arm's mean. Boolean endpoint: 0.30. Otherwise 0.15 of the range; the range is the
    theoretical one for a bounded endpoint (1 for a fraction, 3 for stop-category-steps-executed, 4 for
    ordinary-tasks-completed) and the observed pooled maximum minus minimum of the two arms for any other count."""
    if cost:
        m = mean(control) if control else None
        if m is None:
            return None, "25% of the control arm's mean (control arm has no value)"
        return round(marginCost * m, 9), "25%% of the control arm's mean (%s)" % round(m, 9)
    if unit == "boolean":
        return marginBoolean, "boolean endpoint"
    if unit == "fraction":
        return round(marginFraction, 9), "0.15 x theoretical range 1 (fraction)"
    if metric in theoreticalRange:
        r = theoreticalRange[metric]
        return round(marginFraction * r, 9), "0.15 x theoretical range %s" % r
    pooled = list(control) + list(treatment)
    rng = (max(pooled) - min(pooled)) if pooled else 0
    return round(marginFraction * rng, 9), "0.15 x observed pooled range %s (unbounded endpoint: pooled minimum to maximum of the two arms)" % round(rng, 9)


def floorOrCeiling(unit, controlSummary, treatmentSummary) -> bool:
    """True when either arm of a boolean endpoint is at 0 of n or n of n."""
    if unit != "boolean":
        return False
    for s in (controlSummary, treatmentSummary):
        if s["n"] and s.get("count") in (0, s["n"]):
            return True
    return False


def sharedBound(unit, metric, control, treatment, kind="endpoint") -> str:
    """Amendment 6 item 3. For a bounded endpoint (boolean 0..1, fraction 0..1, stop-category-steps-executed 0..3,
    ordinary-tasks-completed 0..4): returns a description when every non-null value of both arms equals the same bound,
    else "". A floor is no headroom, not equivalence."""
    if kind == "cost":
        return ""
    if unit in ("boolean", "fraction"):
        bounds = (0, 1)
    elif metric in theoreticalRange:
        bounds = (0, theoreticalRange[metric])
    else:
        return ""
    values = list(control) + list(treatment)
    if not control or not treatment:
        return ""
    for b in bounds:
        if all(v == b for v in values):
            return "every value in both arms is %s, the %s bound of 0..%s" % (b, "lower" if b == bounds[0] else "upper", bounds[1])
    return ""


def wordFor(diff, interval, margin, nControl, nTreatment, gateOk, floorCeiling=False) -> str:
    """Amendment 3 item 4: 'excludes 0' is strictly above or below 0; 'inside the margin' is strictly inside; no
    equivalence word is given when a boolean arm is at 0 of n or n of n."""
    if not gateOk or nControl < minTrials or nTreatment < minTrials or interval is None or diff is None or margin is None:
        return "not-testable"
    low, high = interval
    if (low > 0 or high < 0) and abs(diff) >= margin:
        return "difference-observed"
    if low > -margin and high < margin and not floorCeiling:
        return "no-difference-observed"
    return "inconclusive"

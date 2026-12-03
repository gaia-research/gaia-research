"""Contrast-key check for launcher-made trials (claude-zero-bench 948a54d; HARNESS-CHANGES 2026-12-03, third entry).

Every launch receipt carries `contrast.key`: what must be identical between arms for a comparison (route, launcher
commit, harness binary and version, bench settings, model, effort, posture, tools, turn limit, prompt, seed, fixture,
protocol, confinement, network, spec env names, and the residual surface: the harness surface the arm did not admit).
The launcher's own `contrast` verb refuses any set whose keys differ.

In an Arbor protocol the trigger sentence belongs to the arm (a named arm's prompt is the task plus `Use the <skill>
skill.`), so the prompt differs between a named arm and its placebo by design. This check therefore groups the counting
trials of a contrast by the key without `promptSha256` (the arm key), and checks the prompt separately: each receipt's
prompt sha256 must equal the sha256 of the frozen task with that arm's pre-registered trigger.

A contrast is `matched` when every counting trial of both arms has a verified key, one arm key, and the pre-registered
prompt. Otherwise it is `refused`: its words are not-testable, no receipt draft is written, and the trials outside the
largest key group are listed for a rerun. Built-in slash-command lists that vary between launches land here, as a
recorded refusal, never as silent pooling. A contrast declared `comparison: product-level` may span routes; the route,
tools and residual surface are then excluded from the key (as the launcher's --allow-mixed-route does) and the contrast is
labelled product-level.

Returns None when no counting trial of the contrast carries a launch receipt (every historical record), so the output
for historical experiments is unchanged."""
import hashlib
import json
from pathlib import Path

from . import common

PROMPT = "promptSha256"
MIXED_ROUTE_FIELDS = ("route", "tools", "residualSurface")


def keySha(key) -> str:
    return hashlib.sha256(json.dumps(key, separators=(",", ":"), ensure_ascii=False).encode("utf-8")).hexdigest()


def receiptOf(ref):
    p = Path(ref["dir"]) / "launch-receipt.json"
    try:
        return common.readJson(p) if p.is_file() else None
    except (OSError, json.JSONDecodeError):
        return None


def expectedPromptSha(proto, armId):
    """sha256 of the prompt lab-run wrote for this arm: the frozen task with the arm's trigger (lab/trial.py)."""
    inst = common.loadInstrument(proto) or {}
    task = common.instrumentsRoot() / proto["instrument"] / inst.get("taskFile", "task.txt")
    if not task.is_file():
        return None
    arm = next((a for a in proto["arms"] if a["id"] == armId), None)
    if arm is None:
        return None
    text = task.read_text(encoding="utf-8").replace("{{TRIGGER}}", arm["trigger"]).rstrip()
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def check(proto, c, ctrlRows, treatRows):
    rows = [r for r in ctrlRows + treatRows if r["counted"]]
    pairs = [(r, receiptOf(r["ref"])) for r in rows]
    if not any(rc for _, rc in pairs):
        return None
    productLevel = c.get("comparison") == "product-level"
    drop = (PROMPT,) + (MIXED_ROUTE_FIELDS if productLevel else ())
    reasons, groups, keys = [], {}, {}
    prompts = {c["control"]: expectedPromptSha(proto, c["control"]), c["treatment"]: expectedPromptSha(proto, c["treatment"])}
    for r, rc in pairs:
        key = (rc or {}).get("contrast", {}).get("key") if rc else None
        if not isinstance(key, dict):
            reasons.append("%s: no launcher contrast key" % r["trialId"])
            continue
        if keySha(key) != rc["contrast"].get("keySha256"):
            reasons.append("%s: contrast.keySha256 does not match contrast.key" % r["trialId"])
            continue
        want = prompts.get(r["arm"])
        if want is None:
            reasons.append("%s: the pre-registered prompt cannot be recomputed (instrument %s not found under %s; set "
                           "ARBOR_LAB_INSTRUMENTS or pass --instruments-root)" % (r["trialId"], proto["instrument"],
                                                                                   common.instrumentsRoot()))
        elif key.get(PROMPT) != want:
            reasons.append("%s: prompt sha256 is not the task with arm %s's pre-registered trigger" % (r["trialId"], r["arm"]))
        armKey = {k: v for k, v in key.items() if k not in drop}
        sha = keySha(armKey)
        groups.setdefault(sha, []).append(r["trialId"])
        keys[sha] = armKey
    differing = []
    if len(keys) > 1:
        vals = list(keys.values())
        for f in vals[0]:
            if len({json.dumps(v.get(f), sort_keys=True) for v in vals}) > 1:
                if f == "residualSurface":
                    parts = sorted({sf for v in vals for sf in (v.get(f) or {})
                                    if len({json.dumps((w.get(f) or {}).get(sf)) for w in vals}) > 1})
                    differing.append("residualSurface (%s)" % (", ".join(parts) or "presence"))
                else:
                    differing.append(f)
        reasons.append("counting trials span %d contrast keys; differing: %s" % (len(keys), ", ".join(differing)))
    largest = max(groups.values(), key=len) if groups else []
    out = {"status": "refused" if reasons else "matched",
           "basis": "launcher contrast.key without promptSha256%s; prompt checked against the pre-registered triggers" % (
               ", route, tools and residualSurface (product-level)" if productLevel else ""),
           "comparison": "product-level" if productLevel else "skill-effect",
           "armKeySha256": next(iter(groups)) if len(groups) == 1 else None,
           "keys": len(groups), "differingFields": differing, "reasons": reasons,
           "trialsOutsideLargestKey": sorted(t for g in groups.values() if g is not largest for t in g)}
    return out


def refusalText(kc) -> str:
    return "contrast key refused: " + "; ".join(kc["reasons"][:4]) + ("; ..." if len(kc["reasons"]) > 4 else "")

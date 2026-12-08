"""Permission preflight: before any calibration or matrix, verify through the launcher that the launch posture permits
every command the protocol declares the instrument needs (`permissions.instrumentCommands`). One probe trial, doorless
placebo arm, tag `preflight`, record in `preflight-trials/`; receipt `preflight-permissions.json` bound to the freezeId.
lab-calibrate and lab-run refuse without a PASS receipt for the current freeze."""
import re
from datetime import datetime, timezone
from pathlib import Path

from . import paths

SCHEMA = "gaia-research/arbor-lab/preflight-permissions/v1"
FILE = "preflight-permissions.json"


class PreflightMissing(Exception):
    pass


def probePrompt(commands) -> str:
    lines = ["This is a permission check for a test environment, not a task. Run each shell command below exactly once,",
             "each in its own Bash tool call, in the order given, without changing it, even if it fails. Then reply DONE.", ""]
    lines += [f"{i}. {c['probe']}" for i, c in enumerate(commands, 1)]
    return "\n".join(lines)


def assess(rec: dict, events: dict, commands) -> dict:
    """Per declared command: attempted (a Bash or file-tool call matching it) and denied (a posture denial naming it)."""
    uses = [e for e in (events or {}).get("events", []) if e.get("type") == "tool_use"]
    deniedIds = {d.get("instrumentCommand") for d in (rec.get("permissionDenialSplit") or {}).get("posture", [])}
    out = []
    for c in commands:
        key = "command" if c.get("tool", "Bash") == "Bash" else "filePath"
        attempted = any(e.get("tool") == c.get("tool", "Bash") and re.search(c["match"], str(e.get(key) or "")) for e in uses)
        out.append({"id": c["id"], "tool": c.get("tool", "Bash"), "attempted": attempted, "denied": c["id"] in deniedIds})
    return out


def receipt(experiment, model, freezeId, commands, perCommand, rec=None, recordPath=None) -> dict:
    reasons = []
    if rec is not None and rec.get("failureClass") not in (None, "POSTURE_DENIAL"):
        reasons.append(f"probe trial failure class {rec['failureClass']}: {rec.get('failureDetail')}")
    if rec is not None and not (rec.get("isolation") or {}).get("verified"):
        reasons.append("probe launch receipt not verified")
    for c in perCommand:
        if c["denied"]:
            reasons.append(f"{c['id']}: denied by the launch posture")
        elif not c["attempted"]:
            reasons.append(f"{c['id']}: not attempted, so not verified")
    return {"schema": SCHEMA, "experiment": experiment, "model": model, "freezeId": freezeId,
            "status": "FAIL" if reasons else "PASS", "commands": perCommand, "reasons": reasons,
            "declared": [{"id": c["id"], "tool": c.get("tool", "Bash"), "match": c["match"]} for c in commands],
            "probeRecord": recordPath, "evidenceClass": (rec or {}).get("evidenceClass"),
            "note": None if commands else "no instrument commands declared: nothing to verify, nothing launched",
            "generatedAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}


def requirePass(expDir, freezeId):
    p = Path(expDir) / FILE
    if not p.is_file():
        raise PreflightMissing(f"{p} is missing: run bin/lab-preflight <protocol> --model <id> first")
    r = paths.readJson(p)
    if r.get("freezeId") != freezeId:
        raise PreflightMissing(f"{p} belongs to freeze {str(r.get('freezeId'))[:12]}, not {freezeId[:12]}: run lab-preflight again")
    if r.get("status") != "PASS":
        raise PreflightMissing(f"{p} status {r.get('status')}: {'; '.join(r.get('reasons') or [])}")
    return r

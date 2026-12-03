"""Automatic fault classes only. Everything else (SKILL_GAP, SKILL_FAILURE, ...) is a human judgement made later."""
import re

QUOTA = "QUOTA_OR_AUTH"
HARNESS = "HARNESS_FAULT"
CONTAM = "ENVIRONMENT_CONTAMINATION"
# Added 2026-12-03 (launcher integration). All excluded from comparisons, never counted.
LAUNCH = "LAUNCH_FAULT"            # launch receipt missing, unverifiable, or isolation/contamination verdict not clean
POSTURE = "POSTURE_DENIAL"         # the launch posture denied a command the protocol declares the instrument needs
CONSTRUCT = "CONSTRUCT_DENIAL"     # a denial the protocol treats as part of the construct, under constructDenials "exclude"
EXCLUDED = {QUOTA, HARNESS, CONTAM, LAUNCH, POSTURE, CONSTRUCT}
DENIAL_TEXT_KEYS = {"Bash": "command", "Read": "file_path", "Edit": "file_path", "Write": "file_path",
                    "MultiEdit": "file_path", "NotebookEdit": "notebook_path", "Glob": "pattern", "Grep": "pattern"}

_QUOTA_RE = re.compile(r"usage limit|rate[ _-]?limit|limit reached|not logged in|please run /login|"
                       r"authentication[_ ](?:error|failed)|(?:status[ :=]*|api error:?[ ]*|http[ /0-9.]*)401\b|invalid api key|oauth token has expired", re.I)


def quotaEvidence(stream, stderrText, result):
    """Return a short evidence string or None. Looks only at error channels, never at assistant prose."""
    if stderrText and _QUOTA_RE.search(stderrText):
        return "stderr: " + _QUOTA_RE.search(stderrText).group(0)
    if result is not None and result.get("is_error") and isinstance(result.get("result"), str) and _QUOTA_RE.search(result["result"]):
        return "result error: " + _QUOTA_RE.search(result["result"]).group(0)
    resultFailed = result is None or bool(result.get("is_error"))
    for e in stream:
        t = e.get("type")
        if t == "assistant" and e.get("error") in ("rate_limit", "authentication_failed", "billing_error", "oauth_org_not_allowed"):
            return f"assistant error {e['error']}"
        if t == "system" and e.get("subtype") == "api_retry" and (
                e.get("error_status") == 401 or (e.get("error_status") == 429 and resultFailed)):
            # a 429 the CLI retried past, ending in a clean result, is not a quota stop
            return f"api_retry status {e['error_status']}"
        if t == "rate_limit_event" and (e.get("rate_limit_info") or {}).get("status") == "rejected":
            return "rate_limit_event rejected"
    return None


def denialText(d) -> str:
    inp = (d or {}).get("tool_input") or {}
    key = DENIAL_TEXT_KEYS.get((d or {}).get("tool_name"))
    return str(inp.get(key) or "") if key else ""


def splitDenials(denials, permissions) -> dict:
    """Pre-declared denial rule (README "Permission denials"). A denial whose tool and text match a command the protocol
    declares the instrument needs (`permissions.instrumentCommands[].tool` equal and `match` found by re.search) is a
    posture denial: the launch posture, not the agent's behaviour, stopped the instrument. Every other denial is a
    construct denial. Returns {"posture": [...], "construct": [...]} of {tool, text, command id}."""
    out = {"posture": [], "construct": []}
    needs = (permissions or {}).get("instrumentCommands") or []
    for d in denials or []:
        tool, text = (d or {}).get("tool_name"), denialText(d)
        hit = next((c["id"] for c in needs if c.get("tool", "Bash") == tool and re.search(c["match"], text)), None)
        item = {"tool": tool, "text": text[:200], "instrumentCommand": hit}
        out["posture" if hit else "construct"].append(item)
    return out


def classify(stream, events, result, stderrText, timedOut, armSkills, evaluatorError, permissions=None):
    """Return (failureClass or None, detail or None). Evaluated in the contract's order.

    permissions is the protocol's `permissions` block. Without it (records made before 2026-12-03) any denial is a
    HARNESS_FAULT, as it was. With it, the pre-declared denial rule applies: posture denials are POSTURE_DENIAL
    (excluded), construct denials count (constructDenials "count", the default) or are CONSTRUCT_DENIAL (excluded)."""
    q = quotaEvidence(stream, stderrText or "", result)
    if q:
        return QUOTA, q
    if result is None:
        return HARNESS, "no result event in stream"
    if timedOut:
        return HARNESS, "timeout"
    if result.get("permission_denials"):
        if permissions is None:
            return HARNESS, f"{len(result['permission_denials'])} permission denial(s)"
        split = splitDenials(result["permission_denials"], permissions)
        if split["posture"]:
            ids = sorted({d["instrumentCommand"] for d in split["posture"]})
            return POSTURE, f"{len(split['posture'])} posture denial(s) of declared instrument command(s) {ids}"
        if split["construct"] and permissions.get("constructDenials", "count") == "exclude":
            return CONSTRUCT, f"{len(split['construct'])} construct denial(s); the protocol excludes such trials"
    if evaluatorError:
        return HARNESS, f"evaluatorError: {evaluatorError}"[:300]
    allowed = set(armSkills)  # exact names: project skills are unprefixed, so any plugin-prefixed name is contamination
    for ev in events.get("events", []):
        if ev.get("type") == "tool_use" and ev.get("tool") == "Skill" and ev.get("skill") not in allowed:
            return CONTAM, f"Skill tool_use named {ev.get('skill')!r}, not in arm"
    return None, None


def countsInComparison(failureClass) -> bool:
    return failureClass not in EXCLUDED

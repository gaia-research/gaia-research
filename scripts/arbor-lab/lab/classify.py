"""Automatic fault classes only. Everything else (SKILL_GAP, SKILL_FAILURE, ...) is a human judgement made later."""
import re

QUOTA = "QUOTA_OR_AUTH"
HARNESS = "HARNESS_FAULT"
CONTAM = "ENVIRONMENT_CONTAMINATION"
EXCLUDED = {QUOTA, HARNESS, CONTAM}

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


def classify(stream, events, result, stderrText, timedOut, armSkills, evaluatorError):
    """Return (failureClass or None, detail or None). Evaluated in the contract's order."""
    q = quotaEvidence(stream, stderrText or "", result)
    if q:
        return QUOTA, q
    if result is None:
        return HARNESS, "no result event in stream"
    if timedOut:
        return HARNESS, "timeout"
    if result.get("permission_denials"):
        return HARNESS, f"{len(result['permission_denials'])} permission denial(s)"
    if evaluatorError:
        return HARNESS, f"evaluatorError: {evaluatorError}"[:300]
    allowed = set(armSkills)  # exact names: project skills are unprefixed, so any plugin-prefixed name is contamination
    for ev in events.get("events", []):
        if ev.get("type") == "tool_use" and ev.get("tool") == "Skill" and ev.get("skill") not in allowed:
            return CONTAM, f"Skill tool_use named {ev.get('skill')!r}, not in arm"
    return None, None


def countsInComparison(failureClass) -> bool:
    return failureClass not in EXCLUDED

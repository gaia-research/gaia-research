"""GitHub Issue-based benchmark request lifecycle & duplicate-claim prevention."""

from __future__ import annotations

import json
import re
from datetime import datetime, timedelta, timezone
from typing import Any

from .hashing import strict_json_loads

CLAIM_BLOCK_RE = re.compile(r"```json\s*(\{.*?\})\s*```", re.DOTALL)
STATE_PREFIX = "bench-state:"
DEFAULT_LEASE_HOURS = 24
MIN_LEASE_HOURS = 1
MAX_LEASE_HOURS = 72
VALID_STATUS_STATES = {"ready", "claimed", "running", "blocked", "submitted", "verified", "completed"}
CLAIMANT_STATUS_STATES = {"claimed", "running", "blocked", "submitted"}


def _parse_iso(ts: str) -> datetime | None:
    if not isinstance(ts, str) or not ts.strip():
        return None
    if ts.endswith("Z"):
        ts = ts[:-1] + "+00:00"
    try:
        dt = datetime.fromisoformat(ts)
    except ValueError:
        return None
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def _valid_lease_hours(raw: Any, default: int) -> int | None:
    if raw is None:
        return default
    if isinstance(raw, bool) or not isinstance(raw, int):
        return None
    if raw < MIN_LEASE_HOURS or raw > MAX_LEASE_HOURS:
        return None
    return raw


ISSUE_COMMENT_URL_ID_RE = re.compile(r"#issuecomment-([0-9]+)$")


def _comment_sort_key(comment: dict[str, Any], index: int) -> tuple[str, int, int]:
    """Order comments by server createdAt, breaking same-second ties by monotonic numeric comment ID."""
    created_at = str(comment.get("createdAt") or "")
    db_id = comment.get("databaseId")
    if isinstance(db_id, int) and not isinstance(db_id, bool):
        return (created_at, 0, db_id)
    raw_id = comment.get("id")
    if isinstance(raw_id, int) and not isinstance(raw_id, bool):
        return (created_at, 0, raw_id)
    if isinstance(raw_id, str) and raw_id.isdigit():
        return (created_at, 0, int(raw_id))
    url = str(comment.get("url") or "")
    m = ISSUE_COMMENT_URL_ID_RE.search(url)
    if m:
        return (created_at, 0, int(m.group(1)))
    return (created_at, 1, index)


def _extract_label_events(issue_data: dict[str, Any]) -> list[dict[str, Any]]:
    raw = issue_data.get("labelEvents")
    if raw is None:
        raw = issue_data.get("events")
    if raw is None:
        raw = issue_data.get("timelineItems")
    if isinstance(raw, dict) and isinstance(raw.get("nodes"), list):
        raw = raw["nodes"]
    if not isinstance(raw, list):
        return []
    out: list[dict[str, Any]] = []
    for idx, item in enumerate(raw):
        if not isinstance(item, dict):
            continue
        ev_kind = str(item.get("event") or item.get("__typename") or "").lower()
        if ev_kind in {"labeled", "labeledevent"}:
            action = "LABELED"
        elif ev_kind in {"unlabeled", "unlabeledevent"}:
            action = "UNLABELED"
        else:
            continue
        label_obj = item.get("label")
        label_name = str(label_obj.get("name") if isinstance(label_obj, dict) else (label_obj or ""))
        if not label_name.startswith(STATE_PREFIX):
            continue
        created_at = str(item.get("createdAt") or item.get("created_at") or "")
        if _parse_iso(created_at) is None:
            continue
        actor_obj = item.get("actor")
        actor_login = str(actor_obj.get("login") if isinstance(actor_obj, dict) else (actor_obj or ""))
        out.append(
            {
                "type": f"LABEL_{action}",
                "label": label_name[len(STATE_PREFIX) :],
                "actor": actor_login,
                "createdAt": created_at,
                "sortTie": (1, idx),
            }
        )
    return out


def _event_sort_key(ev: dict[str, Any], index: int) -> tuple[float, int, int, int]:
    dt = _parse_iso(str(ev.get("createdAt") or ""))
    ts = dt.timestamp() if dt is not None else 0.0
    tie = ev.get("sortTie") or (1, index)
    etype = str(ev.get("type") or "")
    # Preserve exact comment-ID order among all protocol comments (prio=1), while ordering
    # LABEL_UNLABELED before comments (0) and LABEL_LABELED after comments (2) on 1s ties (fail-closed).
    if etype == "LABEL_UNLABELED":
        kind_prio = 0
    elif etype == "LABEL_LABELED":
        kind_prio = 2
    else:
        kind_prio = 1
    return (ts, kind_prio, tie[0], tie[1])


def _extract_protocol_events(comments: list[dict[str, Any]]) -> list[dict[str, Any]]:
    events: list[dict[str, Any]] = []
    indexed_comments = list(enumerate(comments))
    indexed_comments.sort(key=lambda pair: _comment_sort_key(pair[1], pair[0]))
    for idx, comment in indexed_comments:
        body = comment.get("body") or ""
        author = (comment.get("author") or {}).get("login") or "unknown"
        created_at = str(comment.get("createdAt") or "")
        comment_id = str(comment.get("id") or comment.get("databaseId") or "")
        sk = _comment_sort_key(comment, idx)
        for match in CLAIM_BLOCK_RE.finditer(body):
            try:
                obj = strict_json_loads(match.group(1))
            except (json.JSONDecodeError, ValueError):
                continue
            if not isinstance(obj, dict):
                continue
            event_type = obj.get("type")
            if event_type in {"CLAIM_V1", "RELEASE_V1", "RECLAIM_V1", "STATUS_V1"}:
                events.append(
                    {
                        "type": event_type,
                        "payload": obj,
                        "commentAuthor": author,
                        "createdAt": created_at,
                        "commentId": comment_id,
                        "sortTie": (sk[1], sk[2]),
                    }
                )
    return events


def evaluate_issue_claim(
    issue_data: dict[str, Any],
    *,
    request_id: str,
    agent_id: str,
    run_id: str | None = None,
    now: datetime | None = None,
    lease_hours: int = DEFAULT_LEASE_HOURS,
) -> dict[str, Any]:
    """Deterministically resolve claimability and first-commenter-wins conflicts."""
    now_dt = (now or datetime.now(timezone.utc)).astimezone(timezone.utc)
    issue_state = str(issue_data.get("state") or "OPEN").upper()
    labels = [
        str(lb.get("name") if isinstance(lb, dict) else lb)
        for lb in (issue_data.get("labels") or [])
    ]
    state_labels = [lb[len(STATE_PREFIX) :] for lb in labels if lb.startswith(STATE_PREFIX)]
    priority_order = ("completed", "verified", "submitted", "blocked", "running", "claimed", "ready")
    current_label_state = next((s for s in priority_order if s in state_labels), state_labels[0] if state_labels else "ready")

    if issue_state != "OPEN":
        return {
            "claimable": False,
            "requestId": request_id,
            "currentState": "completed" if current_label_state == "completed" else "closed",
            "activeClaim": None,
            "conflict": True,
            "winnerRunId": None,
            "reason": f"Issue is {issue_state}, not OPEN.",
        }

    if current_label_state in {"submitted", "verified", "completed"}:
        return {
            "claimable": False,
            "requestId": request_id,
            "currentState": current_label_state,
            "activeClaim": None,
            "conflict": True,
            "winnerRunId": None,
            "reason": f"Request lifecycle label is '{current_label_state}'.",
        }

    comment_events = _extract_protocol_events(issue_data.get("comments") or [])
    label_events = _extract_label_events(issue_data)
    raw_label_blocked = False
    for lev in sorted(label_events, key=lambda item: ((_parse_iso(item["createdAt"]) or now_dt).timestamp(), item["sortTie"][1])):
        if lev.get("label") == "blocked":
            raw_label_blocked = lev["type"] == "LABEL_LABELED"
    has_label_timeline = bool(label_events) and (raw_label_blocked == (current_label_state == "blocked"))
    events = comment_events + (label_events if has_label_timeline else [])
    events = [ev for _i, ev in sorted(enumerate(events), key=lambda pair: _event_sort_key(pair[1], pair[0]))]

    active_claim: dict[str, Any] | None = None
    effective_state = current_label_state
    maintainer_locked_state = False
    label_blocked = (current_label_state == "blocked") if not has_label_timeline else False
    claimant_blocked = False

    for ev in events:
        etype = ev["type"]
        if etype == "LABEL_LABELED":
            if ev.get("label") == "blocked":
                label_blocked = True
                if ev.get("actor") == "mbtiongson1" or not claimant_blocked:
                    maintainer_locked_state = ev.get("actor") == "mbtiongson1"
                    claimant_blocked = False
                    effective_state = "blocked"
            continue
        if etype == "LABEL_UNLABELED":
            if ev.get("label") == "blocked":
                label_blocked = False
                if ev.get("actor") == "mbtiongson1" or not claimant_blocked:
                    maintainer_locked_state = False
                    claimant_blocked = False
                    if effective_state == "blocked":
                        effective_state = "claimed" if active_claim else "ready"
            continue

        payload = ev["payload"]
        ev_req = payload.get("requestId")
        if ev_req != request_id:
            continue
        if effective_state in {"submitted", "verified", "completed"}:
            # Submitted/verified/completed requests are terminal for claiming even if lease time elapsed.
            break
        if etype in {"CLAIM_V1", "RECLAIM_V1"}:
            if maintainer_locked_state:
                continue
            run_val = payload.get("runId")
            agent_val = payload.get("agentId")
            ev_lease_h = _valid_lease_hours(payload.get("leaseHours"), lease_hours)
            if not isinstance(run_val, str) or len(run_val.strip()) < 4:
                continue
            if not isinstance(agent_val, str) or not agent_val.strip():
                continue
            if ev_lease_h is None:
                continue
            claimed_at = str(ev["createdAt"] or payload.get("claimedAtUtc") or now_dt.strftime("%Y-%m-%dT%H:%M:%SZ"))
            claimed_dt = _parse_iso(claimed_at)
            if claimed_dt is None:
                continue
            expires_at = claimed_dt + timedelta(hours=ev_lease_h)

            if active_claim is None:
                if has_label_timeline and label_blocked and not claimant_blocked:
                    continue
                active_claim = {
                    "agentId": agent_val,
                    "commentAuthor": ev["commentAuthor"],
                    "runId": run_val,
                    "claimedAtUtc": claimed_at,
                    "expiresAtUtc": expires_at.strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "commentId": ev["commentId"],
                }
                effective_state = "claimed"
            else:
                prev_exp = _parse_iso(active_claim["expiresAtUtc"])
                if etype == "RECLAIM_V1" and prev_exp is not None and claimed_dt >= prev_exp:
                    if not label_blocked or claimant_blocked:
                        active_claim = {
                            "agentId": agent_val,
                            "commentAuthor": ev["commentAuthor"],
                            "runId": run_val,
                            "claimedAtUtc": claimed_at,
                            "expiresAtUtc": expires_at.strftime("%Y-%m-%dT%H:%M:%SZ"),
                            "commentId": ev["commentId"],
                        }
                        label_blocked = False
                        claimant_blocked = False
                        effective_state = "claimed"
        elif etype == "RELEASE_V1":
            if ev["commentAuthor"] == "mbtiongson1" and (
                not active_claim or payload.get("runId") == active_claim.get("runId") or not payload.get("runId")
            ):
                active_claim = None
                effective_state = "ready"
                maintainer_locked_state = False
                claimant_blocked = False
                # Only clear label_blocked if we proved chronological order via label timeline;
                # without label timeline, an old RELEASE_V1 cannot override a later manual bench-state:blocked label.
                if has_label_timeline:
                    label_blocked = False
            elif (
                not maintainer_locked_state
                and active_claim
                and (claimant_blocked or not label_blocked)
                and isinstance(payload.get("runId"), str)
                and payload.get("runId") == active_claim.get("runId")
                and ev["commentAuthor"] == active_claim.get("commentAuthor")
            ):
                active_claim = None
                if claimant_blocked:
                    label_blocked = False
                claimant_blocked = False
                effective_state = "blocked" if label_blocked else "ready"
        elif etype == "STATUS_V1":
            st = payload.get("state")
            if not isinstance(st, str) or st not in VALID_STATUS_STATES:
                continue
            ev_ts_str = str(ev["createdAt"] or payload.get("updatedAtUtc") or "")
            ev_dt = _parse_iso(ev_ts_str)
            if ev_dt is None:
                continue
            if ev["commentAuthor"] == "mbtiongson1":
                effective_state = st
                maintainer_locked_state = st == "blocked"
                if has_label_timeline:
                    label_blocked = st == "blocked"
                claimant_blocked = False
                if st == "ready":
                    active_claim = None
            elif (
                not maintainer_locked_state
                and active_claim is not None
                and ev["commentAuthor"] == active_claim.get("commentAuthor")
            ):
                prev_exp = _parse_iso(active_claim["expiresAtUtc"])
                if prev_exp is not None and ev_dt < prev_exp and st in CLAIMANT_STATUS_STATES:
                    if st == "blocked":
                        claimant_blocked = True
                        effective_state = "blocked"
                    elif not label_blocked or claimant_blocked:
                        if claimant_blocked:
                            label_blocked = False
                        claimant_blocked = False
                        effective_state = st

    if has_label_timeline and current_label_state == "blocked" and effective_state not in {"submitted", "verified", "completed"}:
        if not any(ev.get("label") == "blocked" for ev in label_events):
            # Incomplete timeline omitted the active blocked label event; fail closed unless claimant-blocked expired.
            label_blocked = True
            if not claimant_blocked:
                effective_state = "blocked"

    if effective_state in {"submitted", "verified", "completed"}:
        return {
            "claimable": False,
            "requestId": request_id,
            "currentState": effective_state,
            "activeClaim": active_claim,
            "conflict": True,
            "winnerRunId": active_claim.get("runId") if active_claim else None,
            "reason": f"Request is currently in '{effective_state}' state.",
        }

    if effective_state == "blocked" or (label_blocked and not claimant_blocked):
        exp_dt = _parse_iso(active_claim["expiresAtUtc"]) if active_claim else None
        if (
            not maintainer_locked_state
            and (claimant_blocked or not label_blocked)
            and active_claim is not None
            and exp_dt is not None
            and now_dt >= exp_dt
        ):
            return {
                "claimable": True,
                "requestId": request_id,
                "currentState": "expired-blocked-reclaimable",
                "activeClaim": active_claim,
                "conflict": False,
                "winnerRunId": None,
                "reclaimRequired": True,
                "reason": f"Blocked claim expired at {active_claim.get('expiresAtUtc')}; eligible for RECLAIM_V1.",
            }
        return {
            "claimable": False,
            "requestId": request_id,
            "currentState": "blocked",
            "activeClaim": active_claim,
            "conflict": True,
            "winnerRunId": active_claim.get("runId") if active_claim else None,
            "reason": "Request is currently in 'blocked' state.",
        }

    if active_claim is not None:
        exp_dt = _parse_iso(active_claim["expiresAtUtc"])
        lease_active = exp_dt is not None and now_dt < exp_dt
        same_run = bool(run_id and active_claim.get("runId") == run_id and active_claim.get("agentId") == agent_id)
        if same_run and lease_active:
            return {
                "claimable": True,
                "requestId": request_id,
                "currentState": effective_state,
                "activeClaim": active_claim,
                "conflict": False,
                "winnerRunId": run_id,
                "reason": "Current run holds the winning active lease.",
            }
        if lease_active:
            return {
                "claimable": False,
                "requestId": request_id,
                "currentState": effective_state,
                "activeClaim": active_claim,
                "conflict": True,
                "winnerRunId": active_claim.get("runId"),
                "reason": f"Active claim held by {active_claim.get('agentId')} (runId={active_claim.get('runId')}) until {active_claim.get('expiresAtUtc')}.",
            }
        return {
            "claimable": True,
            "requestId": request_id,
            "currentState": "expired-lease-reclaimable",
            "activeClaim": active_claim,
            "conflict": False,
            "winnerRunId": None,
            "reclaimRequired": True,
            "reason": f"Prior claim lease expired at {active_claim.get('expiresAtUtc')}; eligible for RECLAIM_V1.",
        }

    return {
        "claimable": True,
        "requestId": request_id,
        "currentState": effective_state,
        "activeClaim": None,
        "conflict": False,
        "winnerRunId": None,
        "reason": "Request is open, unclaimed, and ready.",
    }

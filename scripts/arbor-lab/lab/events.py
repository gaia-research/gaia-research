"""stream-json to events.json (contract section 4)."""
import json
import os
from pathlib import Path

SCHEMA = "gaia-research/arbor-lab/events/v1"
FILE_TOOLS = {"Write": "file_path", "Edit": "file_path", "NotebookEdit": "notebook_path", "Read": "file_path",
              "MultiEdit": "file_path"}


def readStream(path) -> list:
    """Parsed JSON objects of a stream file; unparseable lines are skipped."""
    out = []
    p = Path(path)
    if not p.exists():
        return out
    for line in p.read_text(encoding="utf-8", errors="replace").splitlines():
        line = line.strip()
        if not line.startswith("{"):
            continue
        try:
            out.append(json.loads(line))
        except json.JSONDecodeError:
            continue
    return out


def initEvent(stream) -> dict:
    for e in stream:
        if e.get("type") == "system" and e.get("subtype") == "init":
            return e
    return {}


def resultEvent(stream):
    found = None
    for e in stream:
        if e.get("type") == "result":
            found = e
    return found


def relPath(p, ws):
    if not isinstance(p, str):
        return p
    for root in {str(ws), os.path.realpath(ws)}:
        if p == root:
            return "."
        if p.startswith(root + os.sep):
            return p[len(root) + 1:]
    return p


def _blocks(msg):
    c = (msg or {}).get("content")
    return c if isinstance(c, list) else []


def _resultText(content) -> str:
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text")
    return ""


def normalize(stream: list, prompt: str, workspace) -> dict:
    """Build the events.json dict. Single-turn: every event has turn 1."""
    init, res = initEvent(stream), resultEvent(stream)
    events = [{"i": 0, "turn": 1, "type": "user_turn", "text": prompt}]
    lastText, lastStop = "", None

    def add(ev):
        ev["i"] = len(events)
        ev["turn"] = 1
        events.append(ev)

    for e in stream:
        t = e.get("type")
        sub = {"sub": True} if e.get("parent_tool_use_id") else {}
        if t == "assistant":
            msg = e.get("message") or {}
            if msg.get("stop_reason"):
                lastStop = msg["stop_reason"]
            for b in _blocks(msg):
                bt = b.get("type")
                if bt == "text" and b.get("text"):
                    lastText = b["text"]
                    add({"type": "text", "text": b["text"], **sub})
                elif bt == "tool_use":
                    inp = b.get("input") or {}
                    ev = {"type": "tool_use", "tool": b.get("name"), "id": b.get("id"), **sub}
                    if b.get("name") == "Skill":
                        ev["skill"] = inp.get("skill")
                    elif b.get("name") == "Bash":
                        ev["command"] = inp.get("command")
                    elif b.get("name") in FILE_TOOLS:
                        ev["filePath"] = relPath(inp.get(FILE_TOOLS[b["name"]]), workspace)
                    elif b.get("name") in ("Glob", "Grep"):
                        ev["pattern"] = inp.get("pattern")
                    add(ev)
        elif t == "user":
            for b in _blocks(e.get("message")):
                if b.get("type") == "tool_result":
                    add({"type": "tool_result", "forId": b.get("tool_use_id"), "isError": bool(b.get("is_error")),
                         "text": _resultText(b.get("content"))[:4000], **sub})
    final = lastText
    if res is not None:
        if isinstance(res.get("result"), str) and res["result"]:
            final = res["result"]
        lastStop = res.get("stop_reason") or lastStop
    add({"type": "turn_end", "finalText": final, "stopReason": lastStop})
    acts = [e["skill"] for e in events if e.get("type") == "tool_use" and e.get("tool") == "Skill" and e.get("skill")]
    return {"schema": SCHEMA,
            "init": {"model": init.get("model"), "skills": list(init.get("skills") or []),
                     "tools": list(init.get("tools") or []), "claudeCodeVersion": init.get("claude_code_version")},
            "events": events, "finalText": final, "skillActivations": acts,
            "numTurns": (res or {}).get("num_turns"), "isError": bool((res or {}).get("is_error", res is None))}

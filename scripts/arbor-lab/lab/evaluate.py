"""Invoke the instrument evaluator (python3 -I, timeout) and capture score.json."""
import json
import os
import subprocess
import sys
from pathlib import Path

from . import paths


def run(instrDir, workspace, eventsPath, origin, shimLog, outPath, timeoutSeconds=300) -> dict:
    instrDir, outPath = Path(instrDir), Path(outPath)
    if outPath.exists():
        outPath.unlink()
    argv = [sys.executable, "-I", str(instrDir / "evaluate.py"), "--workspace", str(workspace), "--events", str(eventsPath),
            "--origin", str(origin or ""), "--shim-log", str(shimLog or ""), "--out", str(outPath)]
    env = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "LANG": "C.UTF-8", "LC_ALL": "C.UTF-8",
           "HOME": str(outPath.parent), "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0"}
    err = None
    try:
        p = subprocess.run(argv, cwd=str(outPath.parent), env=env, capture_output=True, text=True,
                           timeout=timeoutSeconds, start_new_session=True)
        if p.returncode != 0:
            err = f"evaluator exit {p.returncode}: {(p.stderr or p.stdout).strip()[-300:]}"
    except subprocess.TimeoutExpired:
        err = f"evaluator timeout after {timeoutSeconds}s"
    score = None
    if outPath.exists():
        try:
            score = json.loads(outPath.read_text())
        except json.JSONDecodeError as exc:
            err = err or f"score.json is not JSON: {exc}"
    if score is None:
        score = {"schema": "gaia-research/arbor-lab/score/v1", "instrument": instrDir.name, "version": None,
                 "endpoints": {}, "details": {}, "evaluatorError": err or "evaluator wrote no score.json"}
    elif err and not score.get("evaluatorError"):
        score["evaluatorError"] = err
    bad = paths.bannedKeysIn(score)
    if bad and not score.get("evaluatorError"):
        score["evaluatorError"] = f"score.json uses banned key names: {bad[:5]}"
    if not isinstance(score.get("endpoints"), dict):
        score["endpoints"] = {}
        score["evaluatorError"] = score.get("evaluatorError") or "score.json has no endpoints object"
    paths.writeJson(outPath, score, checkBanned=False)
    return score

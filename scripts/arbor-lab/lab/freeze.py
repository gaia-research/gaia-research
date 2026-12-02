"""Freeze: hash protocol, instrument parts, skills and the harness itself; refuse to run when anything moved."""
import hashlib
import json
import os
import shutil
import subprocess
from datetime import datetime, timezone
from pathlib import Path

from . import hashing, paths, protocol

SCHEMA = "gaia-research/arbor-lab/hashes/v1"
INSTRUMENT_PARTS = ["repo", "hidden", "task.txt", "evaluate.py", "instrument.json", "shims", "user-script.json"]


class FreezeError(Exception):
    pass


def claudeEnvironment() -> dict:
    """Pin the CLI the trials will run: resolved binary path and the text of `--version`. Fake or missing binaries
    (tests) hash to a stable placeholder instead of raising."""
    binary = paths.CLAUDE_BIN
    real = os.path.realpath(binary)
    try:
        p = subprocess.run([binary, "--version"], capture_output=True, text=True, timeout=30,
                           env={"PATH": os.environ.get("PATH", "/usr/bin:/bin"),
                                "HOME": os.environ.get("HOME", ""),
                                "CLAUDE_CONFIG_DIR": os.environ.get("CLAUDE_CONFIG_DIR", paths.DEFAULT_CONFIG_DIR)})
        version = p.stdout.strip() if p.returncode == 0 and p.stdout.strip() else f"unavailable(exit {p.returncode})"
    except (OSError, subprocess.SubprocessError):
        version = "unavailable(not runnable)"
    return {"claudeBinaryPath": real, "claudeVersion": version}


def compute(protoPath, instrumentsRoot=None) -> dict:
    protoPath = Path(protoPath)
    proto = protocol.load(protoPath)
    idir = protocol.instrumentDir(proto, instrumentsRoot)
    if not idir.is_dir():
        raise FreezeError(f"instrument directory missing: {idir}")
    task = (idir / "task.txt").read_text(encoding="utf-8") if (idir / "task.txt").is_file() else ""
    if task.count("{{TRIGGER}}") != 1:
        raise FreezeError(f"{idir}/task.txt must contain {{{{TRIGGER}}}} exactly once (found {task.count('{{TRIGGER}}')})")
    skills = {}
    for name, spec in proto["skills"].items():
        src = Path(spec["source"])
        if not (src / "SKILL.md").is_file():
            raise FreezeError(f"skill {name}: {src}/SKILL.md missing")
        md = hashing.sha256File(src / "SKILL.md")
        declared = spec.get("skillMdSha256")
        if declared and declared != md:
            raise FreezeError(f"skill {name}: SKILL.md sha256 {md[:12]} differs from protocol skillMdSha256 {declared[:12]}")
        skills[name] = {"dirSha256": hashing.sha256Dir(src), "skillMdSha256": md}
    body = {
        "schema": SCHEMA,
        "protocolSha256": hashing.sha256File(protoPath),
        "instrument": {"id": proto["instrument"], **{p: hashing.sha256Path(idir / p) for p in INSTRUMENT_PARTS}},
        "skills": skills,
        "harness": {"lab": hashing.sha256Dir(paths.LAB_PKG), "bin": hashing.sha256Dir(paths.BIN_DIR),
                    "schemas": hashing.sha256Dir(paths.SCHEMA_DIR)},
        "environment": claudeEnvironment(),
    }
    body["freezeId"] = hashlib.sha256(json.dumps(body, sort_keys=True).encode()).hexdigest()
    return body


def archiveExperiment(expDir) -> Path:
    """Move everything a freeze produced (hashes, gates, records, run orders) into archive-<oldFreezeId12>/."""
    expDir = Path(expDir)
    old = paths.readJson(expDir / "hashes.json").get("freezeId", "unknown")[:12]
    dest = expDir / f"archive-{old}"
    n = 1
    while dest.exists():
        n += 1
        dest = expDir / f"archive-{old}.{n}"
    dest.mkdir()
    for name in ["hashes.json", "trials", "trials-calib", "trials-excluded", "trials-stale"]:
        if (expDir / name).exists():
            shutil.move(str(expDir / name), str(dest / name))
    for f in list(expDir.glob("gate-*.json")) + list(expDir.glob("run-order*.json")):
        shutil.move(str(f), str(dest / f.name))
    return dest


def write(protoPath, instrumentsRoot=None, refreeze=False) -> dict:
    """Write hashes.json. If one exists and still matches the disk, return it unchanged. If it differs, refuse unless
    refreeze is set; then the old freeze's hashes, gates and trial records are archived first."""
    body = compute(protoPath, instrumentsRoot)
    hp = Path(protoPath).parent / "hashes.json"
    if hp.is_file():
        stored = paths.readJson(hp)
        if stored.get("freezeId") == body["freezeId"]:
            return stored
        if not refreeze:
            raise FreezeError(f"{hp} already exists with a different freezeId ({stored.get('freezeId', '?')[:12]} vs "
                              f"{body['freezeId'][:12]}: {', '.join(diff(stored, body)) or 'format'}). "
                              "Pass --refreeze (lead approval) to archive the old freeze, gates and trials and freeze again.")
        archiveExperiment(Path(protoPath).parent)
    out = {**body, "frozenAt": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")}
    paths.writeJson(hp, out)
    return out


def diff(a, b, prefix=""):
    out = []
    for k in sorted(set(a) | set(b)):
        if k in ("frozenAt", "freezeId"):
            continue
        va, vb = a.get(k), b.get(k)
        if isinstance(va, dict) and isinstance(vb, dict):
            out += diff(va, vb, prefix + k + ".")
        elif va != vb:
            out.append(prefix + k)
    return out


def verify(protoPath, instrumentsRoot=None) -> str:
    """Return the freezeId, or raise FreezeError naming every changed part."""
    hp = Path(protoPath).parent / "hashes.json"
    if not hp.is_file():
        raise FreezeError(f"{hp} is missing: run bin/lab-freeze first")
    stored = paths.readJson(hp)
    try:
        now = compute(protoPath, instrumentsRoot)
    except (protocol.ProtocolError, FreezeError) as exc:
        raise FreezeError(f"freeze check could not run: {exc}")
    changed = diff(stored, now)
    if changed:
        raise FreezeError("frozen hashes differ from disk: " + ", ".join(changed) + ". Re-freeze only with the lead's approval.")
    if stored.get("freezeId") != now["freezeId"]:
        raise FreezeError("freezeId mismatch")
    return now["freezeId"]

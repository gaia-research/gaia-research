"""The only launch path: hand a prepared trial to the canonical benchmark launcher `claude-zero-bench` and verify the
launch receipt it returns.

Rule (founder brief 2026-12-03, sections 3 to 5): every benchmark arm originates from the canonical launcher. arbor-lab
prepares the workspace seed (fixture repository, origin, documented shims), the prompt file, model, effort, permission
posture, turn limit, admitted skill directories with hashes, fixture and protocol hashes and an opaque trial root. The
launcher creates the private TMPDIR and the fresh configuration, composes and verifies isolation (fail closed), launches
and writes a launch receipt. arbor-lab then evaluates the workspace and writes its trial record, which references the
receipt by path and sha256 and carries the receipt's isolation and contamination verdicts.

There is no native launch path and no fallback: when the launcher cannot be found or does not answer, the commands refuse.
`ARBOR_LAB_BENCH` names the launcher executable explicitly (tests point it at a fake backend); otherwise it is resolved on
PATH as `claude-zero-bench`.

Everything the launcher's own schema decides is mapped in this one module (`requestFor`, `RECEIPT`), so a change of the
launcher's shape is a change here only."""
import json
import os
import shutil
import subprocess
from pathlib import Path

from . import hashing, paths

LAUNCHER = "claude-zero-bench"
ENV_OVERRIDE = "ARBOR_LAB_BENCH"
REQUEST_SCHEMA = "gaia-research/arbor-lab/launch-request/v1"
CLEAN = "clean"

# Where the verdicts live in the launcher's receipt. One table, so the mapping to the launcher's committed schema is
# reviewed in one place. Each value is a path of keys.
RECEIPT = {
    "schema": ("schema",),
    "launcherVersion": ("launcher", "version"),
    "launcherCommit": ("launcher", "commit"),
    "harnessVersion": ("harness", "version"),
    "harnessBinarySha256": ("harness", "binarySha256"),
    "isolationVerdict": ("isolation", "verdict"),
    "isolationChecks": ("isolation", "checks"),
    "contaminationVerdict": ("contamination", "verdict"),
    "confinementVerdict": ("confinement", "verdict"),
    "confinementBackend": ("confinement", "backend"),
    "tmpdir": ("isolation", "tmpdir"),
    "tmpdirPrivate": ("isolation", "tmpdirPrivate"),
    "skills": ("inventory", "skills"),
    "model": ("model",),
    "effort": ("effort",),
    "workspace": ("workspace", "path"),
    "stream": ("artifacts", "stream"),
    "stderr": ("artifacts", "stderr"),
    "exitStatus": ("execution", "exitStatus"),
    "timedOut": ("execution", "timedOut"),
    "startedAt": ("execution", "startedAt"),
    "wallSeconds": ("execution", "wallSeconds"),
}


class LauncherUnavailable(Exception):
    """The canonical launcher is missing or does not answer. Nothing may be launched."""


def resolve() -> str:
    """Absolute path of the launcher, or raise LauncherUnavailable. Never returns a fallback."""
    cand = os.environ.get(ENV_OVERRIDE) or shutil.which(LAUNCHER)
    if not cand:
        raise LauncherUnavailable(
            f"{LAUNCHER} was not found on PATH (and {ENV_OVERRIDE} is not set). Every benchmark arm must originate from "
            f"the canonical launcher; arbor-lab has no native launch path and no fallback. Install {LAUNCHER} "
            "(gaia-skill-heaven packages/claude-zero-bench) and run again.")
    p = Path(cand)
    if not (p.is_file() and os.access(p, os.X_OK)):
        raise LauncherUnavailable(f"{cand} is not an executable file; refusing to launch")
    return str(p.resolve())


def identity(launcher: str) -> dict:
    """Launcher path, sha256 and the text of `--version`. A launcher that does not answer is unavailable."""
    try:
        p = subprocess.run([launcher, "--version"], capture_output=True, text=True, timeout=60,
                           env={"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "HOME": os.environ.get("HOME", "")})
    except (OSError, subprocess.SubprocessError) as exc:
        raise LauncherUnavailable(f"{launcher} --version failed: {exc}")
    if p.returncode != 0 or not p.stdout.strip():
        raise LauncherUnavailable(f"{launcher} --version exited {p.returncode}; refusing to launch")
    return {"path": launcher, "sha256": hashing.sha256File(launcher), "version": p.stdout.strip().splitlines()[0]}


def armKind(armSkills, proto) -> str:
    """placebo (no skill, doorless), sham (only control skills), single, or composition. A product-floor comparison is
    never expressed here, so it can never be mislabelled as the placebo."""
    if not armSkills:
        return "placebo"
    controls = set((proto.get("controlSkills") or [])) | {"project-notes"}
    if all(s in controls for s in armSkills):
        return "sham"
    return "single" if len(armSkills) == 1 else "composition"


def requestFor(*, trialRoot, promptFile, model, effort, armSkills, proto, skillHashes, tools, maxTurns, timeoutSeconds,
               envSet, pathPrepend, provenance, outDir) -> dict:
    """The launch request arbor-lab hands to the launcher. Carries names of skills only inside `arm.skills`; the request
    file itself is written outside the runs tree so the agent cannot read it while it works."""
    perms = proto.get("permissions") or {}
    return {
        "schema": REQUEST_SCHEMA,
        "trialRoot": str(trialRoot),
        "workspace": {"seed": str(trialRoot), "cwd": "ws"},
        "prompt": {"file": str(promptFile), "sha256": hashing.sha256File(promptFile)},
        "model": model, "effort": effort,
        "arm": {"kind": armKind(armSkills, proto),
                "skills": [{"name": n, "source": proto["skills"][n]["source"], **skillHashes[n]} for n in armSkills]},
        "permissions": {"mode": "dontAsk", "tools": list(tools), "allowedTools": list(tools) + list(perms.get("allowRules") or [])},
        "maxTurns": maxTurns, "timeoutSeconds": timeoutSeconds,
        "environment": {"pathPrepend": [str(p) for p in pathPrepend], "set": dict(envSet)},
        "provenance": dict(provenance),
        "output": {"dir": str(outDir), "receipt": str(Path(outDir) / "launch-receipt.json"),
                   "stream": str(Path(outDir) / "stream.jsonl"), "stderr": str(Path(outDir) / "stderr.txt")},
    }


def launch(launcher: str, requestPath, timeoutSeconds) -> dict:
    """Run `claude-zero-bench run --request <file>`. Returns {exitCode, stdoutTail, launcherTimedOut}. The launcher owns
    the agent process, its timeout and its environment; arbor-lab only waits (with a margin) and never re-launches."""
    try:
        p = subprocess.run([launcher, "run", "--request", str(requestPath)], capture_output=True, text=True,
                           timeout=timeoutSeconds + 300, start_new_session=True)
        return {"exitCode": p.returncode, "stdoutTail": (p.stdout or "")[-2000:], "stderrTail": (p.stderr or "")[-2000:],
                "launcherTimedOut": False}
    except subprocess.TimeoutExpired:
        return {"exitCode": None, "stdoutTail": "", "stderrTail": "", "launcherTimedOut": True}


def field(receipt: dict, name: str):
    cur = receipt
    for k in RECEIPT[name]:
        if not isinstance(cur, dict) or k not in cur:
            return None
        cur = cur[k]
    return cur


def verify(receiptPath, request: dict) -> dict:
    """Check a launch receipt against the request. Returns a verdict dict; `ok` is False on any missing, unverifiable or
    unclean item, and `reasons` names each one. Fail closed: absent evidence is a failure, never a pass."""
    rp = Path(receiptPath)
    out = {"ok": False, "reasons": [], "receiptPath": str(rp), "receiptSha256": None, "receipt": None}
    if not rp.is_file():
        out["reasons"].append("launch receipt missing")
        return out
    out["receiptSha256"] = hashing.sha256File(rp)
    try:
        receipt = json.loads(rp.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError) as exc:
        out["reasons"].append(f"launch receipt unreadable: {exc}")
        return out
    if not isinstance(receipt, dict):
        out["reasons"].append("launch receipt is not an object")
        return out
    out["receipt"] = receipt
    why = out["reasons"]
    for name in ("schema", "launcherVersion", "harnessVersion"):
        if not field(receipt, name):
            why.append(f"receipt lacks {'.'.join(RECEIPT[name])}")
    if field(receipt, "isolationVerdict") != CLEAN:
        why.append(f"isolation verdict is {field(receipt, 'isolationVerdict')!r}, not {CLEAN!r}")
    if field(receipt, "contaminationVerdict") != CLEAN:
        why.append(f"contamination verdict is {field(receipt, 'contaminationVerdict')!r}, not {CLEAN!r}")
    tmp = field(receipt, "tmpdir")
    if field(receipt, "tmpdirPrivate") is not True or not tmp:
        why.append("receipt does not assert a private TMPDIR")
    elif not _inside(tmp, request["trialRoot"]):
        why.append("TMPDIR is not inside the trial's own root")
    if field(receipt, "model") != request["model"]:
        why.append(f"receipt model {field(receipt, 'model')!r} differs from the request")
    if field(receipt, "effort") != request["effort"]:
        why.append(f"receipt effort {field(receipt, 'effort')!r} differs from the request")
    want = {s["name"]: s["dirSha256"] for s in request["arm"]["skills"]}
    got = field(receipt, "skills")
    if not isinstance(got, list):
        why.append("receipt carries no effective skill inventory")
    else:
        have = {s.get("name"): s.get("dirSha256") for s in got if isinstance(s, dict)}
        if set(have) != set(want):
            why.append(f"effective skills {sorted(have)} differ from admitted {sorted(want)}")
        for n, h in want.items():
            if n in have and have[n] != h:
                why.append(f"skill {n} admitted as {str(have[n])[:12]}, request has {h[:12]}")
    ws = field(receipt, "workspace")
    if not ws or not _inside(ws, request["trialRoot"]):
        why.append("receipt workspace is missing or outside the trial root")
    out["ok"] = not why
    return out


def summary(verdict: dict, launcherId: dict, expDir) -> dict:
    """The part of a verdict that goes into the trial record. No secret values: receipts carry none by contract, and
    only named fields are copied."""
    r = verdict.get("receipt") or {}
    return {
        "launcher": {"name": LAUNCHER, "version": launcherId.get("version"), "sha256": launcherId.get("sha256"),
                     "commit": field(r, "launcherCommit")},
        "launchReceipt": {"path": _rel(verdict["receiptPath"], expDir), "sha256": verdict["receiptSha256"],
                          "schema": field(r, "schema")},
        "harnessVersion": field(r, "harnessVersion"),
        "harnessBinarySha256": field(r, "harnessBinarySha256"),
        # key names avoid the banned list (paths.BANNED_KEYS bans "verdict" in files that may be hashed into a receipt)
        "isolation": {"status": field(r, "isolationVerdict"), "contaminationStatus": field(r, "contaminationVerdict"),
                      "tmpdirPrivate": field(r, "tmpdirPrivate") is True, "checks": field(r, "isolationChecks"),
                      "confinementStatus": field(r, "confinementVerdict"), "confinementBackend": field(r, "confinementBackend"),
                      "verified": verdict["ok"], "reasons": list(verdict["reasons"])},
    }


UNVERIFIED_CLASS = "unverified launch (excluded as a fault)"
SMOKE_CLASS = "workstation smoke evidence (B5)"


def evidenceClassFor(info: dict) -> str:
    """Evidence class of a launcher-made trial, derived from the receipt's verdicts, never asserted by arbor-lab.

    - receipt not verified (missing, unreadable, isolation or contamination not clean): UNVERIFIED_CLASS.
    - composition isolation verified but no operating-system confinement verdict of "confined": workstation smoke
      evidence (B5). A clean temporary configuration is harness-composition isolation, not a sandbox (brief section 4).
    - composition isolation verified and confinement "confined": the class names the backend and stays pending: which
      class such a trial may carry is a governance decision (B5, founder) that arbor-lab does not make."""
    iso = info.get("isolation") or {}
    if not iso.get("verified"):
        return UNVERIFIED_CLASS
    if iso.get("confinementStatus") == "confined":
        return ("launcher-isolated and OS-confined (%s); evidence class pending founder ratification"
                % (iso.get("confinementBackend") or "backend not named"))
    return SMOKE_CLASS


def _inside(child, parent) -> bool:
    try:
        Path(os.path.realpath(child)).relative_to(os.path.realpath(parent))
        return True
    except ValueError:
        return False


def _rel(p, base) -> str:
    try:
        return Path(p).resolve().relative_to(Path(base).resolve()).as_posix()
    except ValueError:
        return str(p)

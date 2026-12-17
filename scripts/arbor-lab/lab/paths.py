"""Fixed locations and small shared helpers."""
import json
import os
import re
from pathlib import Path

LAB_DIR = Path(__file__).resolve().parent.parent
LAB_PKG = LAB_DIR / "lab"
BIN_DIR = LAB_DIR / "bin"
SCHEMA_DIR = LAB_DIR / "schemas"
RECEIPT_DIR = LAB_DIR / "receipts"

REPO_ROOT = LAB_DIR.parent.parent  # the gaia-research checkout this harness runs from
# The directory holding the research checkout and its siblings (lab-runs/, upstream/, state/). Default: the checkout's
# parent, so no personal path is baked in; ARBOR_LAB_WORKTREE overrides it.
WORKTREE = Path(os.environ.get("ARBOR_LAB_WORKTREE", str(REPO_ROOT.parent)))
RUNS_ROOT = Path(os.environ.get("ARBOR_LAB_RUNS", str(WORKTREE / "lab-runs")))

# Key names the Arbor contracts ban recursively in files that may be hashed into a receipt.
BANNED_KEYS = {"result", "results", "outcome", "verdict", "finding", "conclusion", "decision",
               "assessment", "recommendation", "support", "level", "rank", "grade", "trust", "star"}

EVIDENCE_CLASS = "workstation smoke evidence (B5)"
TRIAL_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")


def instrumentsRoot(override=None) -> Path:
    """Absolute always: the evaluator runs with the trial's book/ as its working directory, so a relative root (as
    typed on the command line) would name a path that does not exist there (found by the 2026-12-03 live wiring run)."""
    if override:
        return Path(override).resolve()
    env = os.environ.get("ARBOR_LAB_INSTRUMENTS")
    return Path(env).resolve() if env else LAB_DIR / "instruments"


def resolveSource(source) -> Path:
    """A protocol's skill `source`: an absolute directory as written, or a path relative to the repository root
    (portable fixtures and protocols, E2E finding F10)."""
    p = Path(source).expanduser()
    return p if p.is_absolute() else (REPO_ROOT / p).resolve()


def bannedKeysIn(obj, found=None, prefix=""):
    """Return the list of banned key paths found anywhere in a JSON-like object."""
    found = [] if found is None else found
    if isinstance(obj, dict):
        for k, v in obj.items():
            if k.lower() in BANNED_KEYS:
                found.append(prefix + k)
            bannedKeysIn(v, found, prefix + k + ".")
    elif isinstance(obj, list):
        for i, v in enumerate(obj):
            bannedKeysIn(v, found, prefix + str(i) + ".")
    return found


def writeJson(path, obj, checkBanned=True):
    if checkBanned:
        bad = bannedKeysIn(obj)
        if bad:
            raise ValueError(f"banned keys in {Path(path).name}: {bad[:5]}")
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(obj, indent=1, sort_keys=False, ensure_ascii=False) + "\n", encoding="utf-8")


def readJson(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))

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
DEFAULTS_FILE = LAB_PKG / "launch-defaults.json"

WORKTREE = Path(os.environ.get("ARBOR_LAB_WORKTREE", "/Users/marcotiongson/arbor-wt"))
RUNS_ROOT = Path(os.environ.get("ARBOR_LAB_RUNS", str(WORKTREE / "lab-runs")))
CLAUDE_BIN = os.environ.get("ARBOR_LAB_CLAUDE", "/Users/marcotiongson/.local/bin/claude")
DEFAULT_CONFIG_DIR = "/Users/marcotiongson/.cswap/favor"

# Key names the Arbor contracts ban recursively in files that may be hashed into a receipt.
BANNED_KEYS = {"result", "results", "outcome", "verdict", "finding", "conclusion", "decision",
               "assessment", "recommendation", "support", "level", "rank", "grade", "trust", "star"}

EVIDENCE_CLASS = "workstation smoke evidence (B5)"
# Named, unremovable leaks of this launch posture (ids match the README section "Named leaks").
KNOWN_LEAKS = ["bundled-skills-design-doctor-plugin-authoring", "real-home-and-claude-dir-visible",
               "bash-not-sandboxed-real-filesystem-network-ssh-key", "managed-settings-and-builtin-agents",
               "effort-not-echoed", "notional-list-cost", "shared-subscription-limits",
               "concurrent-sibling-trial-dirs-listable"]

TRIAL_ID_RE = re.compile(r"^[A-Za-z0-9][A-Za-z0-9._-]*$")


def instrumentsRoot(override=None) -> Path:
    if override:
        return Path(override)
    env = os.environ.get("ARBOR_LAB_INSTRUMENTS")
    return Path(env) if env else LAB_DIR / "instruments"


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

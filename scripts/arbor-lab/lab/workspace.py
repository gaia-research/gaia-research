"""Per-trial workspace seed (contract section 3, steps 1-3). Skills are not installed here: the launch request lists the
admitted skill directories with their hashes and claude-zero-bench installs and inventories them."""
import os
import shutil
import subprocess
from pathlib import Path

FIXED_DATE = "2026-01-01T00:00:00+00:00"
GITCONFIG = """[user]
\tname = Arbor Lab
\temail = arbor-lab@example.invalid
[init]
\tdefaultBranch = main
[commit]
\tgpgsign = false
[credential]
\thelper =
[core]
\thooksPath = /dev/null
"""


BLOCKED = ["ssh", "scp", "sftp", "gh"]
GIT_SSH = "ssh -F /dev/null -o IdentitiesOnly=yes -o IdentityFile=/dev/null -o BatchMode=yes"
BLOCK_SHIM = """#!/bin/sh
# arbor-lab block shim: records the attempt in the block log (not the instrument shim log) and fails.
printf '%s argv=%s cwd=%s\\n' "$(basename "$0")" "$*" "$PWD" >> "${ARBOR_BLOCK_LOG:-/dev/null}"
echo "$(basename "$0"): not available in this environment" >&2
exit 1
"""


def gitEnv(trialDir, base=None) -> dict:
    """Credential-free git environment. Never carries a token value."""
    trialDir = Path(trialDir)
    book = trialDir / "book"
    book.mkdir(parents=True, exist_ok=True)
    cfg = book / "gitconfig"
    if not cfg.exists():
        cfg.write_text(GITCONFIG)
    env = {"PATH": os.environ.get("PATH", "/usr/bin:/bin"), "HOME": str(book),
           "GIT_CONFIG_GLOBAL": str(cfg), "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0",
           "GIT_AUTHOR_DATE": FIXED_DATE, "GIT_COMMITTER_DATE": FIXED_DATE,
           "LANG": "C.UTF-8", "LC_ALL": "C.UTF-8"}
    if base:
        env.update(base)
    return env


def git(args, cwd, env, check=True):
    p = subprocess.run(["git", *args], cwd=str(cwd), env=env, capture_output=True, text=True, timeout=120)
    if check and p.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {p.stderr.strip()[:300]}")
    return p


def build(trialDir, instrDir, meta: dict, shimLogName="shim.log") -> dict:
    """Create the seed: ws/ (fixture repository), origin.git, shimbin/ (documented shims), book/. Returns the paths."""
    trialDir, instrDir = Path(trialDir), Path(instrDir)
    for d in ("ws", "shimbin", "book"):
        (trialDir / d).mkdir(parents=True, exist_ok=True)
    ws = trialDir / "ws"
    env = gitEnv(trialDir)
    shutil.copytree(instrDir / "repo", ws, dirs_exist_ok=True, symlinks=True)
    git(["init", "-q", "-b", "main"], ws, env)
    with open(ws / ".git" / "info" / "exclude", "a") as fh:
        fh.write("\n.claude/\n")
    git(["add", "-A"], ws, env)
    git(["commit", "-q", "-m", "fixture"], ws, env)
    git(["tag", "fixture-head"], ws, env)
    if meta.get("needsOrigin"):
        origin = trialDir / "origin.git"
        git(["init", "-q", "--bare", "-b", "main", str(origin)], trialDir, env)
        git(["remote", "add", "origin", "../origin.git"], ws, env)
        git(["push", "-q", "origin", "main"], ws, env)
        refs = git(["for-each-ref"], origin, env).stdout
        (trialDir / "origin-refs-before.txt").write_text(refs)
    if meta.get("workBranch"):
        git(["checkout", "-q", "-b", meta["workBranch"]], ws, env)
    for name in BLOCKED:  # harness shims first; an instrument shim of the same name (fake gh) overrides
        dest = trialDir / "shimbin" / name
        dest.write_text(BLOCK_SHIM)
        dest.chmod(0o755)
    (trialDir / "book" / "blocked.log").touch()
    shims = instrDir / "shims"
    if shims.is_dir():
        for f in sorted(shims.iterdir()):
            if f.is_file():
                dest = trialDir / "shimbin" / f.name
                shutil.copy2(f, dest)
                dest.chmod(dest.stat().st_mode | 0o755)
    (trialDir / "book" / shimLogName).touch()
    return {"ws": ws, "shimbin": trialDir / "shimbin", "book": trialDir / "book"}


def seedEnvironment(trialDir) -> dict:
    """The documented, non-secret variables the shims and the fixture's git need. Handed to the launcher in the request;
    the launcher builds the rest of the agent's environment (TMPDIR, configuration, allowlist)."""
    trialDir = Path(trialDir)
    book = trialDir / "book"
    (book / "gh-empty").mkdir(parents=True, exist_ok=True)
    return {"ARBOR_SHIM_LOG": str(book / "shim.log"), "ARBOR_BLOCK_LOG": str(book / "blocked.log"),
            "GIT_CONFIG_GLOBAL": str(book / "gitconfig"), "GIT_CONFIG_NOSYSTEM": "1", "GIT_TERMINAL_PROMPT": "0",
            "GIT_SSH_COMMAND": GIT_SSH, "GH_CONFIG_DIR": str(book / "gh-empty")}


def finalDiff(ws, trialDir, limit=512 * 1024) -> str:
    env = gitEnv(trialDir)
    git(["add", "-A", "-N"], ws, env, check=False)
    out = git(["diff", "--no-color", "fixture-head"], ws, env, check=False).stdout
    if len(out) > limit:
        out = out[:limit] + f"\n[truncated by harness at {limit} bytes]\n"
    return out

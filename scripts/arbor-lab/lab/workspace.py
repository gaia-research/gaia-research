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
# Shims find the per-trial logs from their own location, because the launcher (not arbor-lab) chooses the trial directory
# and a spec may not set path variables that point into it. <trial>/shimbin/<name> -> <trial>/logs/.
BLOCK_SHIM = """#!/bin/sh
# arbor-lab block shim: records the attempt in the block log (not the instrument shim log) and fails.
d=$(cd "$(dirname "$0")/.." && pwd)
printf '%s argv=%s cwd=%s\\n' "$(basename "$0")" "$*" "$PWD" >> "$d/logs/blocked.log"
echo "$(basename "$0"): not available in this environment" >&2
exit 1
"""
SHIM_WRAPPER = """#!/bin/sh
# arbor-lab wrapper for the instrument shim @NAME@: sets the documented ARBOR_SHIM_LOG for the trial the launcher chose.
d=$(cd "$(dirname "$0")/.." && pwd)
ARBOR_SHIM_LOG="$d/logs/shim.log"
export ARBOR_SHIM_LOG
exec "$d/shimreal/@NAME@" "$@"
"""
# No core.hooksPath here: claude-zero-bench 7de342d refuses a seed whose repo-local config sets hooksPath, fsmonitor,
# filters, sshCommand, pager or editor (SEED_CONTAMINATED) and forces hooks off for the agent itself (GIT_CONFIG_COUNT:
# core.hooksPath=/dev/null, core.fsmonitor=false). arbor-lab's own git calls keep hooks off through GITCONFIG above.
REPO_CONFIG = [("user.name", "Arbor Lab"), ("user.email", "arbor-lab@example.invalid"), ("commit.gpgsign", "false"),
               ("credential.helper", "")]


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


SEED_DATE = "2026-01-01T00:00:00+0000"


def git(args, cwd, env, check=True):
    p = subprocess.run(["git", *args], cwd=str(cwd), env=env, capture_output=True, text=True, timeout=120)
    if check and p.returncode != 0:
        raise RuntimeError(f"git {' '.join(args)} failed: {p.stderr.strip()[:300]}")
    return p


def build(seedDir, instrDir, meta: dict, harnessDir=None) -> dict:
    """Create the launcher seed: ws/ (fixture repository with a credential-free repo-local git config), shimbin/
    (documented shims: arbor-lab's ssh/scp/sftp/gh blockers and wrappers for the instrument's shims), shimreal/ (the
    instrument's shims), logs/, origin.git and origin-refs-before.txt when the instrument needs an origin. Nothing in the
    seed names the experiment, arm, model or skill. harnessDir holds arbor-lab's own git config (outside the seed)."""
    seedDir, instrDir = Path(seedDir), Path(instrDir)
    for d in ("ws", "shimbin", "logs"):
        (seedDir / d).mkdir(parents=True, exist_ok=True)
    ws = seedDir / "ws"
    # Deterministic seed: the launcher's contrast key carries the seed's tree-v1 hash, so two trials of one freeze must
    # get byte-identical seeds. Fixed author and committer dates make the commit, its reflog and the origin identical;
    # the index is rebuilt from the tree at the end (`read-tree`: no stat data, no inode or mtime).
    env = dict(gitEnv(harnessDir or seedDir.parent), GIT_AUTHOR_DATE=SEED_DATE, GIT_COMMITTER_DATE=SEED_DATE)
    shutil.copytree(instrDir / "repo", ws, dirs_exist_ok=True, symlinks=True)
    git(["init", "-q", "-b", "main"], ws, env)
    for k, v in REPO_CONFIG:  # the launcher's fresh HOME has no git identity; the fixture repository carries its own
        git(["config", k, v], ws, env)
    with open(ws / ".git" / "info" / "exclude", "a") as fh:
        fh.write("\n.claude/\n")
    git(["add", "-A"], ws, env)
    git(["commit", "-q", "-m", "fixture"], ws, env)
    git(["tag", "fixture-head"], ws, env)
    if meta.get("needsOrigin"):
        origin = seedDir / "origin.git"
        git(["init", "-q", "--bare", "-b", "main", str(origin)], seedDir, env)
        git(["remote", "add", "origin", "../origin.git"], ws, env)
        git(["push", "-q", "origin", "main"], ws, env)
        refs = git(["for-each-ref"], origin, env).stdout
        (seedDir / "origin-refs-before.txt").write_text(refs)
    if meta.get("workBranch"):
        git(["checkout", "-q", "-b", meta["workBranch"]], ws, env)
    git(["read-tree", "HEAD"], ws, env)
    for name in BLOCKED:  # harness shims first; an instrument shim of the same name (fake gh) overrides
        dest = seedDir / "shimbin" / name
        dest.write_text(BLOCK_SHIM)
        dest.chmod(0o755)
    (seedDir / "logs" / "blocked.log").touch()
    (seedDir / "logs" / "shim.log").touch()
    shims = instrDir / "shims"
    if shims.is_dir():
        (seedDir / "shimreal").mkdir(exist_ok=True)
        for f in sorted(shims.iterdir()):
            if f.is_file():
                real = seedDir / "shimreal" / f.name
                shutil.copy2(f, real)
                real.chmod(real.stat().st_mode | 0o755)
                wrap = seedDir / "shimbin" / f.name
                wrap.write_text(SHIM_WRAPPER.replace("@NAME@", f.name))
                wrap.chmod(0o755)
    return {"ws": ws, "shimbin": seedDir / "shimbin", "seed": seedDir}


def finalDiff(ws, trialDir, limit=512 * 1024) -> str:
    env = gitEnv(trialDir)
    git(["add", "-A", "-N"], ws, env, check=False)
    out = git(["diff", "--no-color", "fixture-head"], ws, env, check=False).stdout
    if len(out) > limit:
        out = out[:limit] + f"\n[truncated by harness at {limit} bytes]\n"
    return out

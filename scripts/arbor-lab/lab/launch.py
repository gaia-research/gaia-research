"""Build the claude -p argv and a scrubbed environment; run with a timeout and kill the whole process group."""
import os
import re
import signal
import subprocess
import time
from datetime import datetime, timezone
from pathlib import Path

from . import paths

# Allowlist: only these operator variables reach the agent. Everything else (PWD, OLDPWD, terminal-multiplexer
# sockets, session ids, tokens, ARBOR_LAB_INSTRUMENTS, ...) is dropped and its name is recorded in launch.json.
ALLOW = ["PATH", "HOME", "USER", "LOGNAME", "SHELL", "TMPDIR", "LANG", "LC_ALL", "TERM", "CLAUDE_CONFIG_DIR",
         "CLAUDE_CODE_OAUTH_TOKEN"]  # the oauth token is subscription auth, if a session happens to use it
GIT_SSH = "ssh -F /dev/null -o IdentitiesOnly=yes -o IdentityFile=/dev/null -o BatchMode=yes"
MCP_EMPTY = '{"mcpServers":{}}'
BASE_FLAGS = {"CLAUDE_CODE_DISABLE_CLAUDE_MDS": "1", "CLAUDE_CODE_DISABLE_AUTO_MEMORY": "1"}


def loadDefaults() -> dict:
    return paths.readJson(paths.DEFAULTS_FILE)


def postureId(d: dict) -> str:
    perm = "allow" if d["permission"] == "dontAsk-allowlist" else "skip"
    return (f"p1-perm-{perm}-bundled-{'off' if d['disableBundledSkills'] else 'on'}"
            f"-home-{'fresh' if d['freshHome'] else 'real'}")


def buildEnv(trialDir, defaults: dict, baseEnv=None, extra=None):
    """Return (env, names) where names = {'set': [...], 'inherited': [...], 'removed': [...]}.
    Built from an allowlist. Values never leave this function."""
    baseEnv = dict(os.environ if baseEnv is None else baseEnv)
    trialDir = Path(trialDir)
    env = {k: baseEnv[k] for k in ALLOW if k in baseEnv}
    inherited = sorted(env)
    removed = sorted(k for k in baseEnv if k not in env)
    env.update(BASE_FLAGS)
    env.setdefault("CLAUDE_CONFIG_DIR", paths.DEFAULT_CONFIG_DIR)  # subscription auth lives here
    if defaults.get("disableBundledSkills"):
        env["CLAUDE_CODE_DISABLE_BUNDLED_SKILLS"] = "1"
    shim = trialDir / "shimbin"
    env["PATH"] = f"{shim}{os.pathsep}{env.get('PATH', '/usr/bin:/bin')}"
    env["ARBOR_SHIM_LOG"] = str(trialDir / "book" / "shim.log")
    env["ARBOR_BLOCK_LOG"] = str(trialDir / "book" / "blocked.log")
    cfg = trialDir / "book" / "gitconfig"
    env["GIT_CONFIG_GLOBAL"] = str(cfg)
    env["GIT_CONFIG_NOSYSTEM"] = "1"
    env["GIT_TERMINAL_PROMPT"] = "0"
    env["GIT_SSH_COMMAND"] = GIT_SSH
    ghdir = trialDir / "book" / "gh-empty"
    ghdir.mkdir(parents=True, exist_ok=True)
    env["GH_CONFIG_DIR"] = str(ghdir)
    if defaults.get("freshHome"):
        (trialDir / "home").mkdir(parents=True, exist_ok=True)
        env["HOME"] = str(trialDir / "home")
    if extra:
        env.update(extra)
    harnessSet = set(BASE_FLAGS) | {"CLAUDE_CONFIG_DIR", "PATH", "ARBOR_SHIM_LOG", "ARBOR_BLOCK_LOG", "GIT_CONFIG_GLOBAL",
                                    "GIT_CONFIG_NOSYSTEM", "GIT_TERMINAL_PROMPT", "GIT_SSH_COMMAND", "GH_CONFIG_DIR"}
    if defaults.get("disableBundledSkills"):
        harnessSet.add("CLAUDE_CODE_DISABLE_BUNDLED_SKILLS")
    if defaults.get("freshHome"):
        harnessSet.add("HOME")
    return env, {"set": sorted(harnessSet), "inherited": inherited, "removed": removed}


def buildArgv(prompt, model, effort, tools, maxTurns, defaults, claudeBin=None) -> list:
    tools = list(tools)
    argv = [claudeBin or paths.CLAUDE_BIN, "-p", prompt, "--model", model, "--effort", effort,
            "--setting-sources", "project", "--strict-mcp-config", "--mcp-config", MCP_EMPTY,
            "--tools", ",".join(tools)]
    if defaults["permission"] == "dontAsk-allowlist":
        argv += ["--allowedTools", ",".join(tools), "--permission-mode", "dontAsk"]
    else:
        argv += ["--dangerously-skip-permissions"]
    argv += ["--max-turns", str(maxTurns), "--no-session-persistence", "--output-format", "stream-json", "--verbose"]
    return argv


def run(argv, env, cwd, streamPath, stderrPath, timeoutSeconds) -> dict:
    """Run once. stdin is /dev/null. On timeout the whole process group is killed."""
    t0 = time.time()
    startedAt = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    timedOut = False
    with open(streamPath, "wb") as out, open(stderrPath, "wb") as err:
        proc = subprocess.Popen(argv, cwd=str(cwd), env=env, stdin=subprocess.DEVNULL, stdout=out, stderr=err,
                                start_new_session=True)
        try:
            proc.wait(timeout=timeoutSeconds)
        except subprocess.TimeoutExpired:
            timedOut = True
            try:
                os.killpg(proc.pid, signal.SIGKILL)
            except ProcessLookupError:
                pass
            proc.wait()
        else:
            try:  # reap stragglers the agent may have left in the group
                os.killpg(proc.pid, signal.SIGKILL)
            except (ProcessLookupError, PermissionError):
                pass
    return {"exitCode": None if timedOut else proc.returncode, "timedOut": timedOut,
            "wallSeconds": round(time.time() - t0, 2), "startedAt": startedAt}

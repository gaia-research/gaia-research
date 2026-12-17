"""Non-destructive environment capability probe & provenance collector."""

from __future__ import annotations

import os
import platform
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

from . import __version__
from .hashing import digest_json, harness_source_tree_hash, sha256_file
from .isolation import probe_isolation_capabilities

KNOWN_OPTIONAL_TOOLS = [
    "git",
    "gh",
    "node",
    "bash",
    "unshare",
    "bwrap",
    "sandbox-exec",
    "claude",
    "codex",
]

_SHA40_RE = re.compile(r"^[a-f0-9]{40}$")
_SAFE_VER_RE = re.compile(r"([0-9]+(?:\.[0-9]+)+(?:[A-Za-z0-9.+-]*)?)")


def _normalize_os(system_name: str) -> str:
    low = system_name.strip().lower()
    if low.startswith("darwin"):
        return "darwin"
    if low.startswith("win"):
        return "windows"
    if low in {"linux", "android"}:
        return "linux"
    return low or "unknown"


def _can_write_temp() -> bool:
    try:
        with tempfile.TemporaryDirectory(prefix="gaia-probe-") as tmpdir:
            probe_file = Path(tmpdir) / "probe.txt"
            probe_file.write_text("ok", encoding="utf-8")
            return probe_file.read_text(encoding="utf-8") == "ok"
    except OSError:
        return False


def _probe_cli_version(tool_name: str) -> str | None:
    path = shutil.which(tool_name)
    if not path:
        return None
    try:
        proc = subprocess.run([path, "--version"], capture_output=True, text=True, timeout=3)
    except (OSError, subprocess.TimeoutExpired):
        return None
    text = (proc.stdout or proc.stderr or "").splitlines()[0:1]
    if not text:
        return None
    m = _SAFE_VER_RE.search(text[0])
    return m.group(1) if m else None


def _probe_pyyaml_version() -> str | None:
    try:
        import yaml  # type: ignore

        ver = getattr(yaml, "__version__", None)
        return str(ver) if ver else "installed"
    except Exception:
        return None


def collect_dependency_versions() -> dict[str, str | None]:
    """Collect leak-free version strings for runtime dependencies."""
    return {
        "python": f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}",
        "bash": _probe_cli_version("bash"),
        "bwrap": _probe_cli_version("bwrap"),
        "unshare": _probe_cli_version("unshare"),
        "git": _probe_cli_version("git"),
        "gh": _probe_cli_version("gh"),
        "pyyaml": _probe_pyyaml_version(),
    }


def collect_environment_probe() -> dict[str, Any]:
    """Collect privacy-safe environment capabilities without probing secrets or user data."""
    os_name = _normalize_os(platform.system())
    py_ver = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    tools: dict[str, bool] = {}
    for tool in KNOWN_OPTIONAL_TOOLS:
        tools[tool] = shutil.which(tool) is not None

    network_proxy_vars = sorted(
        k
        for k in ("HTTP_PROXY", "HTTPS_PROXY", "ALL_PROXY", "NO_PROXY", "http_proxy", "https_proxy")
        if os.environ.get(k)
    )

    uid_val: int | None = os.getuid() if hasattr(os, "getuid") else None
    gid_val: int | None = os.getgid() if hasattr(os, "getgid") else None
    iso_caps = probe_isolation_capabilities()
    dep_vers = collect_dependency_versions()

    capabilities = {
        "os": os_name,
        "kernel": platform.release(),
        "arch": platform.machine() or "unknown",
        "pythonVersion": py_ver,
        "pythonExecutableBasename": Path(sys.executable).name,
        "pythonExecutableSha256": sha256_file(Path(sys.executable)),
        "uid": uid_val,
        "gid": gid_val,
        "isRoot": uid_val == 0 if uid_val is not None else False,
        "tempWritable": _can_write_temp(),
        "toolsAvailable": tools,
        "dependencyVersions": dep_vers,
        "proxyEnvVarsConfigured": network_proxy_vars,
        "detectedHarnessBinaries": [h for h in ("claude", "codex") if tools.get(h)],
        "modelIdentityAttestation": "not-attested-offline-probe",
        "isolationCapabilities": iso_caps,
        "harnessVersion": __version__,
        "harnessIdentity": f"gaia-bench-portable/{__version__}",
        "harnessTreeSha256": harness_source_tree_hash(),
    }
    capabilities["envHash"] = digest_json(capabilities)
    return capabilities


def _read_git_state(repo_root: Path | None) -> tuple[str | None, bool | None]:
    if repo_root is None or not repo_root.exists():
        return None, None
    git_bin = shutil.which("git")
    if not git_bin:
        return None, None
    try:
        head_proc = subprocess.run(
            [git_bin, "-C", str(repo_root), "rev-parse", "HEAD"],
            capture_output=True,
            text=True,
            timeout=5,
        )
        head_sha = (head_proc.stdout or "").strip() if head_proc.returncode == 0 else None
        if head_sha and not _SHA40_RE.fullmatch(head_sha):
            head_sha = None
        status_proc = subprocess.run(
            [git_bin, "-C", str(repo_root), "status", "--porcelain"],
            capture_output=True,
            text=True,
            timeout=5,
        )
        dirty = bool((status_proc.stdout or "").strip()) if status_proc.returncode == 0 else None
        return head_sha, dirty
    except (OSError, subprocess.TimeoutExpired):
        return None, None


def collect_provenance(
    repo_root: Path | None,
    *,
    reproduction_cmd: str,
    source_artifacts: list[dict[str, Any]] | None = None,
    env_info: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Assemble privacy-safe runner & source provenance record without overclaiming attestation."""
    info = env_info or collect_environment_probe()
    git_sha, git_dirty = _read_git_state(repo_root)
    return {
        "runnerVersion": __version__,
        "harnessIdentity": info["harnessIdentity"],
        "harnessTreeSha256": info["harnessTreeSha256"],
        "gitCommitSha": git_sha,
        "gitDirty": git_dirty,
        "pythonExecutableSha256": info.get("pythonExecutableSha256"),
        "dependencyVersions": dict(info.get("dependencyVersions") or {}),
        "sourceArtifacts": list(source_artifacts or []),
        "attestationScope": "self-sealed-unattested",
        "attestationNote": (
            "Canonical SHA-256 self-seal verifies internal receipt consistency only; "
            "it does not independently attest host identity, execution wall-clock time, or live model provider."
        ),
        "reproductionCommand": reproduction_cmd,
    }

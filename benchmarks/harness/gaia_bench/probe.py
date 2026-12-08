"""Non-destructive environment capability probe (no Herdr/Unraid/VM assumptions)."""

from __future__ import annotations

import os
import platform
import shutil
import sys
import tempfile
from pathlib import Path
from typing import Any

from .hashing import digest_json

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

    capabilities = {
        "os": os_name,
        "kernel": platform.release(),
        "arch": platform.machine() or "unknown",
        "pythonVersion": py_ver,
        "pythonExecutableBasename": Path(sys.executable).name,
        "uid": uid_val,
        "gid": gid_val,
        "isRoot": uid_val == 0 if uid_val is not None else False,
        "tempWritable": _can_write_temp(),
        "toolsAvailable": tools,
        "proxyEnvVarsConfigured": network_proxy_vars,
        "detectedHarnessBinaries": [h for h in ("claude", "codex") if tools.get(h)],
        "harnessIdentity": "gaia-bench-portable/0.1.0",
    }
    capabilities["envHash"] = digest_json(capabilities)
    return capabilities

"""Portable capability-aware isolation backend for Gaia Benchmark Harness.

Probes actual functional support for userspace kernel sandboxing (bwrap / user
namespaces / netns), enumerates host shared temp roots symbolically without
leaking local paths, constructs fail-closed isolation plans, and wraps child
commands inside bwrap namespaces when available and functional.
"""

from __future__ import annotations

import ctypes
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path
from typing import Any

SAFE_GUEST_HOME = "/trial/home"
SAFE_GUEST_TMP = "/trial/tmp"
SAFE_GUEST_WS = "/trial/ws"
SAFE_GUEST_BUNDLE = "/trial/ws/bundle"
SAFE_GUEST_HARNESS = "/trial/harness"
SAFE_GUEST_ADAPTER = "/trial/adapter"

_SYSTEM_RO_MOUNTS = (
    "/usr",
    "/bin",
    "/sbin",
    "/lib",
    "/lib64",
    "/lib32",
    "/etc/alternatives",
    "/etc/ld.so.cache",
    "/etc/ld.so.conf",
    "/etc/ld.so.conf.d",
)


def discover_shared_temp_roots() -> list[tuple[str, Path]]:
    """Return deduplicated (symbolic_label, Path) pairs for shared temp roots.

    Receipts must record ONLY symbolic labels so local paths never leak.
    """
    candidates: list[tuple[str, Path]] = [
        ("sys-tmp", Path("/tmp")),
        ("var-tmp", Path("/var/tmp")),
        ("dev-shm", Path("/dev/shm")),
        ("platform-tempdir", Path(tempfile.gettempdir())),
    ]
    seen_resolved: set[str] = set()
    out: list[tuple[str, Path]] = []
    for label, path in candidates:
        try:
            key = str(path.resolve())
        except OSError:
            key = str(path)
        if key in seen_resolved:
            continue
        seen_resolved.add(key)
        out.append((label, path))
    return out


def _classify_probe_failure(rc: int, stderr_text: str) -> str:
    low = (stderr_text or "").lower()
    if "operation not permitted" in low or "eperm" in low or "permission denied" in low:
        return "userns-denied-eperm"
    if "invalid argument" in low or "einval" in low:
        return "einval-unsupported"
    if "apparmor" in low or "seccomp" in low or "setting up uid map" in low:
        return "seccomp-or-apparmor-blocked"
    if "no such file" in low:
        return "binary-or-mount-missing"
    return f"nonzero-exit-{rc}"


def _user_home_roots() -> list[Path]:
    """Return resolved user home directories that must never be exposed inside sandbox binds."""
    roots: list[Path] = []
    seen: set[str] = set()
    candidates: list[str] = []
    env_home = os.environ.get("HOME")
    if env_home:
        candidates.append(env_home)
    try:
        candidates.append(str(Path.home()))
    except OSError:
        pass
    for raw in candidates:
        try:
            res = Path(raw).resolve()
        except OSError:
            continue
        key = str(res)
        if key not in seen and key != "/":
            seen.add(key)
            roots.append(res)
    return roots


def _is_inside_user_home(path: Path) -> bool:
    """Return True if path is a user home directory or lies under /home, /Users, /root, or $HOME."""
    try:
        resolved = path.resolve()
    except OSError:
        resolved = path
    s = resolved.as_posix().rstrip("/") or "/"
    if s in {"/", "/home", "/root", "/Users"}:
        return True
    parts = [p for p in resolved.parts if p != "/"]
    if parts and parts[0] in {"home", "Users", "root"}:
        return True
    for home_res in _user_home_roots():
        if resolved == home_res or home_res in resolved.parents:
            return True
    return False


def _covers_user_home(path: Path) -> bool:
    """Return True if path equals or is an ancestor of any user home directory (/home, /Users, /root, $HOME)."""
    try:
        resolved = path.resolve()
    except OSError:
        resolved = path
    for root_name in ("/home", "/Users", "/root"):
        rp = Path(root_name)
        if resolved == rp or resolved in rp.parents:
            return True
    for home_res in _user_home_roots():
        if resolved == home_res or resolved in home_res.parents:
            return True
    return False


def _system_mount_home_masks(system_mounts: tuple[str, ...] = _SYSTEM_RO_MOUNTS) -> list[str]:
    """Return any user home paths lying under mounted system roots that must be masked with tmpfs."""
    mount_paths: list[Path] = []
    for raw in system_mounts:
        p = Path(raw)
        if p.exists():
            try:
                mount_paths.append(p.resolve())
            except OSError:
                mount_paths.append(p)
    masks: list[str] = []
    seen: set[str] = set()
    for home_res in _user_home_roots():
        if any(home_res == mp or mp in home_res.parents for mp in mount_paths):
            hs = str(home_res)
            if hs not in seen:
                seen.add(hs)
                masks.append(hs)
    return masks


def _python_ro_binds(
    *,
    executable: str | None = None,
    prefix: str | None = None,
    base_prefix: str | None = None,
    version_info: tuple[int, int] | None = None,
) -> list[tuple[Path, str]]:
    """Collect minimal read-only mounts needed for Python without exposing or covering user home directories."""
    binds: list[tuple[Path, str]] = []
    seen: set[str] = set()
    std_roots = ("/usr/", "/bin/", "/lib/", "/lib64/")
    exe_str = executable if executable is not None else sys.executable
    pref_str = prefix if prefix is not None else sys.prefix
    base_pref_str = base_prefix if base_prefix is not None else sys.base_prefix
    ver_tuple = version_info if version_info is not None else (sys.version_info.major, sys.version_info.minor)
    py_sub = f"python{ver_tuple[0]}.{ver_tuple[1]}"

    def _add_path(p: Path) -> None:
        try:
            resolved = p.resolve()
        except OSError:
            return
        if not resolved.exists():
            return
        for candidate in (p, resolved):
            cs = str(candidate)
            if any(cs == r.rstrip("/") or cs.startswith(r) for r in std_roots):
                continue
            if cs in {"/", "/home", "/root", "/Users", "/tmp", "/var", "/var/tmp", "/dev", "/dev/shm"}:
                continue
            if _covers_user_home(candidate):
                continue
            if cs not in seen:
                seen.add(cs)
                binds.append((candidate, cs))

    exe_path = Path(exe_str)
    _add_path(exe_path)

    prefixes: list[Path] = []
    for raw in (pref_str, base_pref_str, str(exe_path.parent.parent)):
        if raw:
            prefixes.append(Path(raw))
    try:
        resolved_exe_parent = exe_path.resolve().parent.parent
        prefixes.append(resolved_exe_parent)
    except OSError:
        pass

    for raw_pref in prefixes:
        try:
            pref = raw_pref.resolve()
        except OSError:
            continue
        ps = str(pref)
        if not pref.exists() or ps in {"/", "/home", "/root", "/Users", "/tmp", "/var", "/var/tmp", "/dev", "/dev/shm"}:
            continue
        if any(ps == r.rstrip("/") or ps.startswith(r) for r in std_roots):
            continue

        _add_path(pref / "pyvenv.cfg")
        if _is_inside_user_home(pref) or _covers_user_home(pref):
            # Inside or covering a user home: bind ONLY exact non-home-covering Python subpaths.
            for lib_dir in ("lib", "lib64"):
                sub_p = pref / lib_dir / py_sub
                _add_path(sub_p)
                ld_path = pref / lib_dir
                if ld_path.is_dir():
                    for item in ld_path.glob("libpython*"):
                        _add_path(item)
            bin_dir = pref / "bin"
            if bin_dir.is_dir():
                for item in bin_dir.glob("python*"):
                    _add_path(item)
        else:
            # System/toolchain prefix neither inside nor covering user home: bind safe subdirs individually
            for sub in ("bin", "lib", "lib64", "include"):
                sub_p = pref / sub
                if _covers_user_home(sub_p):
                    if sub in {"lib", "lib64"} and sub_p.is_dir():
                        for item in sub_p.iterdir():
                            if not _covers_user_home(item) and not _is_inside_user_home(item):
                                _add_path(item)
                else:
                    _add_path(sub_p)
    return binds


def _bwrap_base_args(*, unshare_net: bool = False) -> list[str]:
    bwrap_bin = shutil.which("bwrap")
    if not bwrap_bin:
        raise FileNotFoundError("bwrap binary not found")
    args: list[str] = [
        bwrap_bin,
        "--unshare-user",
        "--unshare-pid",
        "--unshare-ipc",
        "--unshare-uts",
    ]
    if unshare_net:
        args.append("--unshare-net")
    args.extend(
        [
            "--die-with-parent",
            "--new-session",
            "--tmpfs",
            "/",
            "--proc",
            "/proc",
            "--dev",
            "/dev",
            "--tmpfs",
            "/tmp",
            "--tmpfs",
            "/var/tmp",
            "--tmpfs",
            "/dev/shm",
        ]
    )
    for sys_path in _SYSTEM_RO_MOUNTS:
        if Path(sys_path).exists():
            args.extend(["--ro-bind-try", sys_path, sys_path])
    for mask_home in _system_mount_home_masks():
        args.extend(["--tmpfs", mask_home])
    for src, dst in _python_ro_binds():
        args.extend(["--ro-bind-try", str(src), dst])
    return args


def _probe_bwrap(*, unshare_net: bool) -> tuple[bool, str | None]:
    if not shutil.which("bwrap"):
        return False, "binary-missing"
    try:
        args = _bwrap_base_args(unshare_net=unshare_net)
        args.extend(
            [
                "--dir",
                "/trial",
                "--dir",
                SAFE_GUEST_HOME,
                "--dir",
                SAFE_GUEST_TMP,
                "--dir",
                SAFE_GUEST_WS,
                "--chdir",
                SAFE_GUEST_WS,
                "--clearenv",
                "--setenv",
                "PATH",
                os.environ.get("PATH", "/usr/bin:/bin"),
                "--setenv",
                "HOME",
                SAFE_GUEST_HOME,
                "--setenv",
                "TMPDIR",
                SAFE_GUEST_TMP,
                "--",
                sys.executable,
                "-I",
                "-c",
                "print('BWRAP_OK')",
            ]
        )
        proc = subprocess.run(args, capture_output=True, text=True, timeout=8)
    except subprocess.TimeoutExpired:
        return False, "timeout"
    except OSError:
        return False, "os-error"
    if proc.returncode == 0 and "BWRAP_OK" in (proc.stdout or ""):
        return True, None
    return False, _classify_probe_failure(proc.returncode, proc.stderr or "")


def _probe_unshare(flag: str) -> tuple[bool, str | None]:
    unshare_bin = shutil.which("unshare")
    if not unshare_bin:
        return False, "binary-missing"
    try:
        proc = subprocess.run([unshare_bin, "-Ur", flag, "true"], capture_output=True, text=True, timeout=5)
    except subprocess.TimeoutExpired:
        return False, "timeout"
    except OSError:
        return False, "os-error"
    if proc.returncode == 0:
        return True, None
    return False, _classify_probe_failure(proc.returncode, proc.stderr or "")


def _probe_subreaper() -> bool:
    if sys.platform not in {"linux", "android"} or not Path("/proc/self/stat").exists():
        return False
    try:
        libc = ctypes.CDLL(None)
        return libc.prctl(36, 1, 0, 0, 0) == 0
    except (OSError, AttributeError):
        return False


def _probe_rlimit_fsize() -> bool:
    try:
        import resource

        return hasattr(resource, "RLIMIT_FSIZE")
    except ImportError:
        return False


def probe_isolation_capabilities() -> dict[str, Any]:
    """Actively test what kernel/userspace isolation boundaries work on this host.

    All returned reasons and labels are strictly sanitized symbolic codes (zero
    local filesystem paths).
    """
    bwrap_present = shutil.which("bwrap") is not None
    unshare_present = shutil.which("unshare") is not None

    bwrap_mount_pid_ok, bwrap_mount_reason = _probe_bwrap(unshare_net=False)
    bwrap_net_ok, bwrap_net_reason = _probe_bwrap(unshare_net=True) if bwrap_mount_pid_ok else (False, bwrap_mount_reason)
    unshare_userns_ok, unshare_mount_reason = _probe_unshare("-m")
    unshare_net_ok, unshare_net_reason = _probe_unshare("-n")
    subreaper_ok = _probe_subreaper()
    rlimit_ok = _probe_rlimit_fsize()

    temp_root_labels = [label for label, _ in discover_shared_temp_roots()]

    return {
        "bwrapPresent": bwrap_present,
        "unsharePresent": unshare_present,
        "bwrapMountPidFunctional": bwrap_mount_pid_ok,
        "bwrapMountPidFailureReason": bwrap_mount_reason,
        "bwrapNetFunctional": bwrap_net_ok,
        "bwrapNetFailureReason": bwrap_net_reason,
        "unshareUsernsFunctional": unshare_userns_ok,
        "unshareUsernsFailureReason": unshare_mount_reason,
        "unshareNetFunctional": unshare_net_ok,
        "unshareNetFailureReason": unshare_net_reason,
        "subreaperFunctional": subreaper_ok,
        "rlimitFsizeFunctional": rlimit_ok,
        "sharedTempRootLabels": temp_root_labels,
        "recommendedBackend": "bwrap-userns" if bwrap_mount_pid_ok else "none-same-uid",
    }


def resolve_isolation_plan(
    requested_mode: str,
    *,
    require_enforced: bool,
    allow_network: bool,
    capabilities: dict[str, Any],
) -> dict[str, Any]:
    """Resolve active isolation backend without ever silently downgrading enforced requests."""
    if requested_mode not in {"auto", "enforced", "unconfined"}:
        raise ValueError(f"Unsupported isolation mode: {requested_mode!r}")

    bwrap_fs_ok = bool(capabilities.get("bwrapMountPidFunctional"))
    bwrap_net_ok = bool(capabilities.get("bwrapNetFunctional"))
    subreaper_ok = bool(capabilities.get("subreaperFunctional"))

    reasons: list[str] = []
    if not bwrap_fs_ok:
        reasons.append(f"bwrap-mount-pid-unavailable:{capabilities.get('bwrapMountPidFailureReason') or 'unknown'}")
    if not allow_network and not bwrap_net_ok:
        reasons.append(f"bwrap-netns-unavailable:{capabilities.get('bwrapNetFailureReason') or 'unknown'}")

    if require_enforced and requested_mode == "unconfined":
        return {
            "requestedMode": requested_mode,
            "requireEnforced": True,
            "activeBackend": "unsupported",
            "supported": False,
            "netUnshared": False,
            "enforcedBoundaries": [],
            "unsupportedReasons": ["enforced-isolation-required-conflicts-with-unconfined-mode"],
        }

    must_enforce = require_enforced or requested_mode == "enforced"
    if must_enforce:
        net_needed = not allow_network
        if not bwrap_fs_ok or (net_needed and not bwrap_net_ok):
            return {
                "requestedMode": requested_mode,
                "requireEnforced": require_enforced,
                "activeBackend": "unsupported",
                "supported": False,
                "netUnshared": False,
                "enforcedBoundaries": [],
                "unsupportedReasons": reasons,
            }

    if requested_mode != "unconfined" and bwrap_fs_ok:
        use_net_ns = (not allow_network) and bwrap_net_ok
        boundaries = ["userns", "mount-ns", "pid-ns", "ipc-ns", "uts-ns", "private-tmpfs", "clearenv"]
        if use_net_ns:
            boundaries.append("net-ns")
        if subreaper_ok:
            boundaries.append("subreaper-procfs")
        return {
            "requestedMode": requested_mode,
            "requireEnforced": require_enforced,
            "activeBackend": "bwrap-userns",
            "supported": True,
            "netUnshared": use_net_ns,
            "enforcedBoundaries": boundaries,
            "unsupportedReasons": reasons if not use_net_ns and not allow_network else [],
        }

    # Same-UID fallback only permitted when strict enforcement is not required
    boundaries = ["per-trial-temp-dirs", "scrubbed-env"]
    if subreaper_ok:
        boundaries.append("subreaper-procfs")
    return {
        "requestedMode": requested_mode,
        "requireEnforced": require_enforced,
        "activeBackend": "none-same-uid",
        "supported": True,
        "netUnshared": False,
        "enforcedBoundaries": boundaries,
        "unsupportedReasons": reasons,
    }


def build_bwrap_command(
    inner_cmd: list[str],
    *,
    trial_home: Path,
    trial_tmp: Path,
    trial_ws: Path,
    env: dict[str, str],
    bundle_dir: Path | None = None,
    harness_dir: Path | None = None,
    adapter_path: Path | None = None,
    unshare_net: bool = True,
) -> tuple[list[str], dict[str, str], str]:
    """Wrap an inner command in a fail-closed bwrap sandbox with guest paths."""
    args = _bwrap_base_args(unshare_net=unshare_net)
    args.extend(
        [
            "--dir",
            "/trial",
            "--bind",
            str(trial_home.resolve()),
            SAFE_GUEST_HOME,
            "--bind",
            str(trial_tmp.resolve()),
            SAFE_GUEST_TMP,
            "--bind",
            str(trial_ws.resolve()),
            SAFE_GUEST_WS,
        ]
    )
    if bundle_dir is not None:
        args.extend(["--ro-bind", str(bundle_dir.resolve()), SAFE_GUEST_BUNDLE])
    if harness_dir is not None:
        args.extend(["--ro-bind", str(harness_dir.resolve()), SAFE_GUEST_HARNESS])
    if adapter_path is not None:
        resolved_adapter = adapter_path.resolve()
        if resolved_adapter.is_file():
            args.extend(["--ro-bind", str(resolved_adapter), SAFE_GUEST_ADAPTER])
        elif resolved_adapter.is_dir():
            args.extend(["--ro-bind", str(resolved_adapter), SAFE_GUEST_ADAPTER])

    guest_env = dict(env)
    guest_env["HOME"] = SAFE_GUEST_HOME
    guest_env["USERPROFILE"] = SAFE_GUEST_HOME
    guest_env["TMPDIR"] = SAFE_GUEST_TMP
    guest_env["TEMP"] = SAFE_GUEST_TMP
    guest_env["TMP"] = SAFE_GUEST_TMP
    guest_env["XDG_CONFIG_HOME"] = f"{SAFE_GUEST_HOME}/.config"
    guest_env["XDG_CACHE_HOME"] = f"{SAFE_GUEST_HOME}/.cache"
    guest_env["XDG_DATA_HOME"] = f"{SAFE_GUEST_HOME}/.local/share"

    args.extend(["--chdir", SAFE_GUEST_WS, "--clearenv"])
    for key in sorted(guest_env.keys()):
        args.extend(["--setenv", key, str(guest_env[key])])
    args.append("--")
    args.extend(inner_cmd)
    return args, guest_env, SAFE_GUEST_WS

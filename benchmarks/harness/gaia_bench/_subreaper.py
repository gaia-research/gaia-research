"""Internal subreaper supervisor wrapper for isolated trial subprocesses."""

from __future__ import annotations

import ctypes
import json
import os
import signal
import subprocess
import sys
import tempfile
import time
from pathlib import Path
from typing import Any


def _enable_linux_subreaper() -> bool:
    if sys.platform not in {"linux", "android"}:
        return False
    try:
        libc = ctypes.CDLL(None)
        # PR_SET_CHILD_SUBREAPER = 36 on Linux
        return libc.prctl(36, 1, 0, 0, 0) == 0
    except (OSError, AttributeError):
        return False


def _find_direct_children_proc(my_pid: int) -> list[int]:
    children: list[int] = []
    proc_root = Path("/proc")
    if not proc_root.is_dir():
        return children
    for entry in proc_root.iterdir():
        if not entry.name.isdigit():
            continue
        pid = int(entry.name)
        if pid == my_pid:
            continue
        try:
            stat_text = (entry / "stat").read_text(encoding="utf-8", errors="ignore")
            rparen = stat_text.rfind(")")
            if rparen == -1:
                continue
            fields = stat_text[rparen + 2 :].split()
            if len(fields) >= 2 and int(fields[1]) == my_pid:
                children.append(pid)
        except OSError:
            continue
    return children


def _dir_bytes(root: Path) -> int:
    total = 0
    for entry in root.rglob("*"):
        try:
            if entry.is_file() and not entry.is_symlink():
                total += entry.stat().st_size
        except OSError:
            pass
    return total


def run_supervised(
    cmd: list[str],
    cwd: str,
    timeout_sec: float | None = None,
    deadline_monotonic: float | None = None,
    monitor_dir: str | None = None,
    max_disk_bytes: int | None = None,
) -> dict[str, Any]:
    if deadline_monotonic is not None:
        deadline_ts = float(deadline_monotonic)
    elif timeout_sec is not None:
        deadline_ts = time.monotonic() + float(timeout_sec)
    else:
        raise ValueError("Either deadline_monotonic or timeout_sec must be provided")
    use_pg = hasattr(os, "killpg")
    subreaper_active = _enable_linux_subreaper() and Path("/proc/self/stat").exists()
    returncode = -1
    orphan_found = False
    disk_exceeded = False
    timed_out = False
    peak_bytes = 0

    monitor_path = Path(monitor_dir) if monitor_dir else None

    use_pg = hasattr(os, "killpg")
    try:
        import resource as _res_mod

        has_rlimit_fsize = hasattr(_res_mod, "RLIMIT_FSIZE")
    except ImportError:
        _res_mod = None
        has_rlimit_fsize = False

    def _apply_child_limits() -> None:
        if use_pg:
            os.setsid()
        if max_disk_bytes is not None and max_disk_bytes > 0 and _res_mod is not None and has_rlimit_fsize:
            soft, hard = _res_mod.getrlimit(_res_mod.RLIMIT_FSIZE)
            cap = int(max_disk_bytes)
            if hard != _res_mod.RLIM_INFINITY:
                cap = min(cap, hard)
            new_cap = cap if soft == _res_mod.RLIM_INFINITY else min(cap, soft)
            # Lower BOTH soft and hard RLIMIT_FSIZE so the child cannot raise soft back to unlimited.
            _res_mod.setrlimit(_res_mod.RLIMIT_FSIZE, (new_cap, new_cap))

    with tempfile.TemporaryFile(mode="w+t", encoding="utf-8") as out_f, tempfile.TemporaryFile(
        mode="w+t", encoding="utf-8"
    ) as err_f:
        rem_launch = deadline_ts - time.monotonic()
        if rem_launch <= 0.0:
            return {
                "returncode": 124,
                "stdout": "",
                "stderr": "",
                "orphanFound": False,
                "descendantCleanupEstablished": subreaper_active,
                "diskExceeded": False,
                "timedOut": True,
                "peakBytes": 0,
                "rlimitFsizeEnforced": False,
            }

        try:
            proc = subprocess.Popen(
                cmd,
                cwd=cwd,
                stdout=out_f,
                stderr=err_f,
                preexec_fn=_apply_child_limits if (use_pg or (max_disk_bytes and has_rlimit_fsize)) else None,
            )
        except OSError as exc:
            return {
                "returncode": 126,
                "stdout": "",
                "stderr": f"Failed to spawn child with limits: {exc}",
                "orphanFound": False,
                "descendantCleanupEstablished": subreaper_active,
                "diskExceeded": False,
                "timedOut": False,
                "peakBytes": 0,
                "rlimitFsizeEnforced": False,
            }
        pgid = proc.pid if use_pg else None
        try:
            while True:
                rc = proc.poll()
                # Check live disk + stdio consumption against cap
                out_sz = out_f.tell()
                err_sz = err_f.tell()
                tree_sz = _dir_bytes(monitor_path) if monitor_path and monitor_path.exists() else 0
                cur_bytes = tree_sz + out_sz + err_sz
                if cur_bytes > peak_bytes:
                    peak_bytes = cur_bytes
                if max_disk_bytes is not None and cur_bytes > max_disk_bytes:
                    disk_exceeded = True
                    if pgid is not None:
                        try:
                            os.killpg(pgid, signal.SIGKILL)
                        except ProcessLookupError:
                            pass
                    else:
                        proc.kill()
                    proc.wait()
                    returncode = 137
                    break
                if rc is not None:
                    returncode = rc
                    break
                rem = deadline_ts - time.monotonic()
                if rem <= 0.0:
                    timed_out = True
                    if pgid is not None:
                        try:
                            os.killpg(pgid, signal.SIGKILL)
                        except ProcessLookupError:
                            pass
                    else:
                        proc.kill()
                    proc.wait()
                    returncode = 124
                    break
                try:
                    proc.wait(timeout=min(0.05, rem))
                except subprocess.TimeoutExpired:
                    pass
        finally:
            if pgid is not None:
                try:
                    os.killpg(pgid, signal.SIGKILL)
                except ProcessLookupError:
                    pass
            if subreaper_active:
                my_pid = os.getpid()
                for _ in range(5):
                    # Reap any zombie children first
                    while True:
                        try:
                            wpid, _ = os.waitpid(-1, os.WNOHANG)
                            if wpid == 0:
                                break
                        except ChildProcessError:
                            break
                    # Check if any live reparented/direct descendants still remain
                    live = _find_direct_children_proc(my_pid)
                    if not live:
                        try:
                            os.waitpid(-1, os.WNOHANG)
                        except ChildProcessError:
                            orphan_found = False
                            break
                    for spid in live:
                        try:
                            os.kill(spid, signal.SIGKILL)
                        except ProcessLookupError:
                            pass
                    time.sleep(0.02)
                else:
                    # Drain zombies one last time and confirm whether ECHILD holds
                    while True:
                        try:
                            wpid, _ = os.waitpid(-1, os.WNOHANG)
                            if wpid == 0:
                                orphan_found = True
                                break
                        except ChildProcessError:
                            orphan_found = False
                            break
                    if _find_direct_children_proc(my_pid):
                        orphan_found = True
            elif pgid is not None:
                time.sleep(0.02)
                try:
                    os.killpg(pgid, 0)
                    orphan_found = True
                except (ProcessLookupError, PermissionError) as exc:
                    orphan_found = isinstance(exc, PermissionError)

        out_f.seek(0)
        err_f.seek(0)
        stdout = out_f.read()
        stderr = err_f.read()

    return {
        "returncode": returncode,
        "stdout": stdout,
        "stderr": stderr,
        "orphanFound": orphan_found,
        "descendantCleanupEstablished": subreaper_active and not orphan_found,
        "diskExceeded": disk_exceeded,
        "timedOut": timed_out,
        "peakBytes": peak_bytes,
        "rlimitFsizeEnforced": bool(max_disk_bytes and max_disk_bytes > 0 and has_rlimit_fsize),
    }


def main() -> int:
    spec = json.loads(sys.stdin.read())
    res = run_supervised(
        spec["cmd"],
        spec["cwd"],
        timeout_sec=spec.get("timeoutSec"),
        deadline_monotonic=spec.get("deadlineMonotonic"),
        monitor_dir=spec.get("monitorDir"),
        max_disk_bytes=spec.get("maxDiskBytes"),
    )
    sys.stdout.write(json.dumps(res))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

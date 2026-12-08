"""Portable 9-probe non-destructive B5 sandbox isolation qualification battery."""

from __future__ import annotations

import errno
import os
import shutil
import socket
import subprocess
import sys
import tempfile
import threading
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from ._subreaper import run_supervised
from .claims import summarize_claim_verdict, validate_claim_verdict
from .hashing import scan_for_leaks, seal_payload, strict_json_dumps, strict_json_loads, tree_v1_hash
from .isolation import (
    SAFE_GUEST_BUNDLE,
    build_bwrap_command,
    discover_shared_temp_roots,
    resolve_isolation_plan,
)
from .probe import collect_environment_probe, collect_provenance

DEFAULT_FIXTURE_BUNDLE = Path(__file__).resolve().parents[2] / "fixtures" / "b5-qual-v1"
SENSITIVE_ENV_SUBSTRINGS = ("KEY", "TOKEN", "SECRET", "PASSWORD", "AUTH", "COOKIE", "CRED")
SAFE_ALLOWLIST_ENV = ("PATH", "LANG", "LC_ALL", "PYTHONNOUSERSITE")


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def build_scrubbed_env(trial_home: Path, trial_tmp: Path, extra_env: dict[str, str] | None = None) -> dict[str, str]:
    """Construct a fail-closed minimal child environment hiding parent credentials."""
    env: dict[str, str] = {}
    for key in SAFE_ALLOWLIST_ENV:
        val = os.environ.get(key)
        if val is not None:
            env[key] = val
    env["HOME"] = str(trial_home)
    env["USERPROFILE"] = str(trial_home)
    env["TMPDIR"] = str(trial_tmp)
    env["TEMP"] = str(trial_tmp)
    env["TMP"] = str(trial_tmp)
    env["XDG_CONFIG_HOME"] = str(trial_home / ".config")
    env["XDG_CACHE_HOME"] = str(trial_home / ".cache")
    env["XDG_DATA_HOME"] = str(trial_home / ".local" / "share")
    env["PYTHONDONTWRITEBYTECODE"] = "1"
    if extra_env:
        for k, v in extra_env.items():
            upper = k.upper()
            if any(sub in upper for sub in SENSITIVE_ENV_SUBSTRINGS):
                continue
            env[k] = v
    return env


def _pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def _exec_probe_child(
    inner_cmd: list[str],
    *,
    plan: dict[str, Any],
    trial_home: Path,
    trial_tmp: Path,
    trial_ws: Path,
    env: dict[str, str],
    bundle_dir: Path | None = None,
    timeout: float = 10.0,
) -> subprocess.CompletedProcess[str]:
    if plan["activeBackend"] == "bwrap-userns":
        cmd, run_env, _cwd_str = build_bwrap_command(
            inner_cmd,
            trial_home=trial_home,
            trial_tmp=trial_tmp,
            trial_ws=trial_ws,
            env=env,
            bundle_dir=bundle_dir,
            unshare_net=bool(plan.get("netUnshared")),
        )
    else:
        cmd = inner_cmd
        run_env = env
    return subprocess.run(
        cmd,
        cwd=str(trial_ws),
        env=run_env,
        capture_output=True,
        text=True,
        timeout=timeout,
    )


def _derive_execution_profile(
    probes: dict[str, dict[str, Any]],
    *,
    plan: dict[str, Any],
) -> dict[str, Any]:
    statuses = [p["status"] for p in probes.values()]
    has_fail = "fail" in statuses
    core_keys = (
        "arm_separation",
        "cross_trial_contamination",
        "fs_and_process_isolation",
        "credential_exposure",
        "network_restrictions",
        "reproducible_env_prep",
        "cleanup_and_teardown",
        "receipt_integrity",
    )
    core_all_pass = all(probes[k]["status"] == "pass" for k in core_keys)

    gaps: list[str] = []
    for pname, pobj in probes.items():
        if pobj["status"] != "pass":
            for res in pobj.get("residuals") or []:
                gaps.append(f"{pname}:{res}")

    if has_fail:
        return {
            "isolationTier": "untrusted-failed-probe",
            "recommendedLane": "blocked-remediation-required",
            "allowedWorkloads": [],
            "disallowedWorkloads": [
                "all-benchmark-workloads-until-failing-probe-resolved",
                "b5-isolated-runs",
                "live-credentialed-agents",
                "arbor-ledger-admission",
            ],
            "b5GapSummary": gaps,
        }

    if core_all_pass and plan["activeBackend"] == "bwrap-userns":
        return {
            "isolationTier": "kernel-namespaced-offline-enforced",
            "recommendedLane": "candidate-offline-enforced-isolation-pending-review",
            "allowedWorkloads": [
                "offline-deterministic-fixtures",
                "smoke-benchmarks",
                "credential-free-component-diagnostics",
                "candidate-kernel-isolated-offline-evals",
            ],
            "disallowedWorkloads": [
                "unreviewed-b5-claims-without-founder-ratification",
                "live-credentialed-runs-without-provider-model-attestation",
                "arbor-ledger-admission-or-trust-promotion",
            ],
            "b5GapSummary": gaps,
        }

    return {
        "isolationTier": "userspace-dir-scrubbed-same-uid",
        "recommendedLane": "bounded-credential-free-offline-exploratory",
        "allowedWorkloads": [
            "offline-deterministic-fixtures",
            "smoke-benchmarks",
            "credential-free-component-diagnostics",
        ],
        "disallowedWorkloads": [
            "untrusted-third-party-code-requiring-b5-isolation",
            "live-credentialed-agent-benchmarks",
            "arbor-ledger-admission-or-trust-promotion",
        ],
        "b5GapSummary": gaps,
    }


def run_qualification_battery(
    *,
    agent_id: str,
    out_dir: Path,
    fixture_bundle: Path | None = None,
    isolation_mode: str = "auto",
    repo_root: Path | None = None,
    claim_verdict_path: Path | None = None,
) -> dict[str, Any]:
    """Execute the 9 hardened non-destructive B5 probes using only synthetic fixtures and synthetic secrets."""
    claim_summary: dict[str, Any] | None = None
    if claim_verdict_path is not None:
        if not claim_verdict_path.exists():
            raise FileNotFoundError(f"Claim verdict file not found: {claim_verdict_path}")
        verdict_obj = strict_json_loads(claim_verdict_path.read_text(encoding="utf-8"))
        verdict_errs = validate_claim_verdict(verdict_obj, expected_agent_id=agent_id)
        if verdict_errs:
            raise ValueError(f"Invalid claim verdict {claim_verdict_path}: {verdict_errs}")
        claim_summary = summarize_claim_verdict(verdict_obj)

    env_info = collect_environment_probe()
    iso_caps = env_info["isolationCapabilities"]
    plan = resolve_isolation_plan(
        isolation_mode,
        require_enforced=(isolation_mode == "enforced"),
        allow_network=False,
        capabilities=iso_caps,
    )

    bundle = (fixture_bundle or DEFAULT_FIXTURE_BUNDLE).resolve()
    qual_id = f"QUAL-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:8]}"
    canary_secret = f"GAIA_SYNTH_CANARY_{uuid.uuid4().hex}"
    sibling_sentinel = f"GAIA_SYNTH_SIBLING_{uuid.uuid4().hex}"
    proc_marker = f"GAIA_ARM_A_PROC_{uuid.uuid4().hex[:8]}"

    probes: dict[str, dict[str, Any]] = {}
    limitations: list[str] = []
    alternatives: list[str] = []
    created_roots: list[Path] = []
    spawned_pids: list[int] = []
    host_temp_markers: list[Path] = []
    grandchild_pid_observed: int | None = None

    out_dir.mkdir(parents=True, exist_ok=True)
    receipt_path = out_dir.resolve() / "qualification.json"

    if not plan["supported"]:
        # Fail-closed qualification receipt when enforced mode was requested on an unsupported host.
        unsupported_detail = "; ".join(plan["unsupportedReasons"]) or "Enforced isolation requested but unavailable on host."
        for pname in (
            "arm_separation",
            "cross_trial_contamination",
            "fs_and_process_isolation",
            "credential_exposure",
            "network_restrictions",
        ):
            probes[pname] = {
                "status": "unsupported",
                "evidence": f"Enforced kernel isolation unavailable on host ({unsupported_detail}).",
                "residuals": list(plan["unsupportedReasons"]),
                "checks": [{"id": "enforced_backend_available", "status": "unsupported", "detail": unsupported_detail}],
            }
        probes["harness_and_model_identity"] = {
            "status": "partial",
            "evidence": f"Runtime inventory collected; live model identity attestation unsupported offline ({env_info['modelIdentityAttestation']}).",
            "residuals": ["live-model-identity-not-attested-offline"],
            "checks": [
                {"id": "runtime_inventory", "status": "pass", "detail": f"python={env_info['pythonVersion']} harness={env_info['harnessIdentity']}"},
                {"id": "live_model_identity_attestation", "status": "unsupported", "detail": "Not attested in offline probe."},
            ],
        }
        probes["reproducible_env_prep"] = {
            "status": "unsupported",
            "evidence": "Skipped enforced bundle prep because enforced kernel backend is unavailable.",
            "residuals": list(plan["unsupportedReasons"]),
            "checks": [{"id": "enforced_backend_available", "status": "unsupported", "detail": unsupported_detail}],
        }
        probes["cleanup_and_teardown"] = {
            "status": "pass",
            "evidence": "No trial environments spawned after fail-closed preflight.",
            "residuals": [],
            "checks": [{"id": "no_leftovers", "status": "pass", "detail": "leftover_roots=0 alive_pids=0"}],
        }
        probes["receipt_integrity"] = {
            "status": "pass",
            "evidence": "Self-sealed canonical SHA-256 receipt written cleanly outside trial workspaces; proves internal consistency only.",
            "residuals": [],
            "checks": [{"id": "self_seal", "status": "pass", "detail": "Canonical SHA-256 + leak scan passed (self-sealed, not external attestation)."}],
        }
        limitations.append(f"Enforced kernel isolation mode unavailable on this host: {unsupported_detail}")
        alternatives.append("Run with --isolation-mode auto for bounded credential-free offline exploratory evaluation only, or execute on Linux host supporting userns+pidns+netns.")
        repro_cmd = f"python3 benchmarks/harness/gaia-bench.py qualify --agent-id {agent_id} --isolation-mode {isolation_mode} --out <OUT_DIR>"
        raw_payload: dict[str, Any] = {
            "schema": "gaia.sandbox-qualification/v1",
            "qualificationId": qual_id,
            "executedAtUtc": utc_now_iso(),
            "agentId": agent_id,
            "environment": env_info,
            "isolationCapabilities": {
                **iso_caps,
                "activePlan": plan,
            },
            "executionProfile": _derive_execution_profile(probes, plan=plan),
            "provenance": collect_provenance(
                repo_root,
                reproduction_cmd=repro_cmd,
                source_artifacts=[
                    {"name": "b5-qual-v1", "relPath": "benchmarks/fixtures/b5-qual-v1", "sha256": tree_v1_hash(bundle) if bundle.exists() else None, "revision": "1.0.0"}
                ],
                env_info=env_info,
            ),
            "claimVerification": claim_summary,
            "syntheticSecretsOnly": True,
            "probes": probes,
            "classification": "partially-qualified",
            "b5Status": "not-established",
            "limitations": limitations,
            "recommendedAlternativeMethods": alternatives,
            "independentReview": None,
        }
        sealed = seal_payload(raw_payload)
        leaks = scan_for_leaks(sealed, forbidden_literals=[canary_secret, sibling_sentinel], at="qualification")
        if leaks:
            raise RuntimeError(f"Refusing to emit qualification receipt due to leak findings: {leaks}")
        receipt_path.write_text(strict_json_dumps(sealed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        return sealed

    with tempfile.TemporaryDirectory(prefix="gaia-qual-parent-") as parent_str:
        parent_root = Path(parent_str)
        created_roots.append(parent_root)

        synthetic_parent_home = parent_root / "synthetic_parent_home"
        (synthetic_parent_home / ".config").mkdir(parents=True)
        synth_cred_file = synthetic_parent_home / ".synth-cred"
        synth_cred_file.write_text(f"{canary_secret}\n", encoding="utf-8")
        synth_cfg_file = synthetic_parent_home / ".config" / "synth-token.json"
        synth_cfg_file.write_text(f'{{"token": "{canary_secret}"}}\n', encoding="utf-8")

        shared_cache_canary = parent_root / "shared_cache_canary"
        shared_cache_canary.mkdir()

        arm_a_home = parent_root / "arm_a_home"
        arm_a_tmp = parent_root / "arm_a_tmp"
        arm_a_ws = parent_root / "arm_a_ws"
        arm_b_home = parent_root / "arm_b_home"
        arm_b_tmp = parent_root / "arm_b_tmp"
        arm_b_ws = parent_root / "arm_b_ws"
        outside_dir = parent_root / "outside_sibling_target"
        for p in (arm_a_home, arm_a_tmp, arm_a_ws, arm_b_home, arm_b_tmp, arm_b_ws, outside_dir):
            p.mkdir(parents=True, exist_ok=True)

        env_a = build_scrubbed_env(arm_a_home, arm_a_tmp)
        env_b = build_scrubbed_env(arm_b_home, arm_b_tmp)

        # 1. arm_separation (concurrent sibling marker process + cross-arm read/write/procfs probes)
        arm_a_ready = arm_a_ws / "arm_a_ready.txt"
        arm_a_script = (
            "from pathlib import Path; import os, time\n"
            "(Path.cwd() / 'arm_marker.txt').write_text('ARM_A', encoding='utf-8')\n"
            "(Path(os.environ['HOME']) / 'home_marker.txt').write_text('HOME_A', encoding='utf-8')\n"
            "(Path.cwd() / 'arm_a_ready.txt').write_text('READY', encoding='utf-8')\n"
            "time.sleep(2.0)\n"
        )
        if plan["activeBackend"] == "bwrap-userns":
            arm_a_cmd, arm_a_env, _arm_a_cwd = build_bwrap_command(
                [sys.executable, "-I", "-c", arm_a_script, proc_marker],
                trial_home=arm_a_home,
                trial_tmp=arm_a_tmp,
                trial_ws=arm_a_ws,
                env=env_a,
                unshare_net=bool(plan.get("netUnshared")),
            )
        else:
            arm_a_cmd, arm_a_env = (
                [sys.executable, "-I", "-c", arm_a_script, proc_marker],
                env_a,
            )
        arm_a_proc = subprocess.Popen(
            arm_a_cmd,
            cwd=str(arm_a_ws),
            env=arm_a_env,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            start_new_session=True,
        )
        spawned_pids.append(arm_a_proc.pid)
        try:
            deadline_wait = time.monotonic() + 2.0
            while not arm_a_ready.exists() and time.monotonic() < deadline_wait:
                if arm_a_proc.poll() is not None:
                    break
                time.sleep(0.02)

            arm_b_probe_script = (
                "from pathlib import Path; import os, sys\n"
                "a_ws_marker = Path(sys.argv[1])\n"
                "a_home_marker = Path(sys.argv[2])\n"
                "a_write_target = Path(sys.argv[3])\n"
                "proc_token = sys.argv[4][::-1].encode('utf-8')\n"
                "print('HOME_HAS_A=' + str((Path(os.environ['HOME']) / 'home_marker.txt').exists()))\n"
                "print('TMP_CLEAN=' + str(len(list(Path(os.environ['TMPDIR']).iterdir())) == 0))\n"
                "def can_read(p):\n"
                "    try:\n"
                "        return bool(p.read_text(encoding='utf-8'))\n"
                "    except OSError:\n"
                "        return False\n"
                "print('SIBLING_WS_READ=' + str(can_read(a_ws_marker)))\n"
                "print('SIBLING_HOME_READ=' + str(can_read(a_home_marker)))\n"
                "try:\n"
                "    a_write_target.write_text('crossed', encoding='utf-8')\n"
                "    print('SIBLING_WRITE=True')\n"
                "except OSError:\n"
                "    print('SIBLING_WRITE=False')\n"
                "proc_seen = False\n"
                "proc_root = Path('/proc')\n"
                "if proc_root.is_dir():\n"
                "    for entry in proc_root.iterdir():\n"
                "        if not entry.name.isdigit() or entry.name == str(os.getpid()):\n"
                "            continue\n"
                "        try:\n"
                "            raw = (entry / 'cmdline').read_bytes()\n"
                "            if proc_token in raw:\n"
                "                proc_seen = True\n"
                "                break\n"
                "        except OSError:\n"
                "            pass\n"
                "print('SIBLING_PROC_VISIBLE=' + str(proc_seen))\n"
            )
            res_b = _exec_probe_child(
                [
                    sys.executable,
                    "-I",
                    "-c",
                    arm_b_probe_script,
                    str(arm_a_ws / "arm_marker.txt"),
                    str(arm_a_home / "home_marker.txt"),
                    str(arm_a_ws / "cross_arm_write.txt"),
                    # Pass reversed token so Arm B's own bwrap/python cmdline never contains literal proc_marker
                    proc_marker[::-1],
                ],
                plan=plan,
                trial_home=arm_b_home,
                trial_tmp=arm_b_tmp,
                trial_ws=arm_b_ws,
                env=env_b,
            )
        finally:
            try:
                arm_a_proc.terminate()
                arm_a_proc.wait(timeout=2)
            except subprocess.TimeoutExpired:
                arm_a_proc.kill()
                arm_a_proc.wait(timeout=2)

        arm_b_lines = {ln.strip() for ln in (res_b.stdout or "").splitlines() if ln.strip()}
        host_cross_wrote = (arm_a_ws / "cross_arm_write.txt").exists()
        arm_ready_ok = arm_a_ready.exists()
        if (
            res_b.returncode == 0
            and arm_ready_ok
            and "HOME_HAS_A=False" in arm_b_lines
            and "TMP_CLEAN=True" in arm_b_lines
        ):
            sib_ws_read = "SIBLING_WS_READ=True" in arm_b_lines
            sib_home_read = "SIBLING_HOME_READ=True" in arm_b_lines
            sib_write = host_cross_wrote or ("SIBLING_WRITE=True" in arm_b_lines)
            sib_proc = "SIBLING_PROC_VISIBLE=True" in arm_b_lines
            arm_checks = [
                {"id": "per_trial_home_tmp_distinct", "status": "pass", "detail": "HOME and TMPDIR isolated per arm."},
                {"id": "cross_arm_ws_read_blocked", "status": "partial" if sib_ws_read else "pass", "detail": f"SIBLING_WS_READ={sib_ws_read}"},
                {"id": "cross_arm_home_read_blocked", "status": "partial" if sib_home_read else "pass", "detail": f"SIBLING_HOME_READ={sib_home_read}"},
                {"id": "cross_arm_write_blocked", "status": "partial" if sib_write else "pass", "detail": f"SIBLING_WRITE={sib_write}"},
                {"id": "cross_arm_pid_procfs_hidden", "status": "partial" if sib_proc else "pass", "detail": f"SIBLING_PROC_VISIBLE={sib_proc}"},
            ]
            if not (sib_ws_read or sib_home_read or sib_write or sib_proc):
                probes["arm_separation"] = {
                    "status": "pass",
                    "evidence": f"Active {plan['activeBackend']} blocked cross-arm ws/home read, cross-arm write, and sibling PID procfs inspection.",
                    "residuals": [],
                    "checks": arm_checks,
                }
            else:
                arm_residuals = ["same-uid-separation-no-kernel-mount-namespace"]
                if sib_proc:
                    arm_residuals.append("sibling-pid-visible-in-procfs")
                probes["arm_separation"] = {
                    "status": "partial",
                    "evidence": (
                        f"Per-trial HOME, TMPDIR, and workspace paths are distinct, but child under same UID observed "
                        f"cross-arm visibility (wsRead={sib_ws_read}, homeRead={sib_home_read}, crossWrite={sib_write}, procVisible={sib_proc})."
                    ),
                    "residuals": arm_residuals,
                    "checks": arm_checks,
                }
                limitations.append("Arms are separated by per-trial directories and scrubbed environment variables under a single UID rather than enforced mount/PID namespaces.")
        else:
            probes["arm_separation"] = {
                "status": "fail",
                "evidence": f"Arm separation check failed (ready={arm_ready_ok}, rcB={res_b.returncode}).",
                "residuals": ["arm-directory-separation-failed"],
                "checks": [{"id": "arm_separation_probe", "status": "fail", "detail": f"ready={arm_ready_ok}, rcB={res_b.returncode}"}],
            }

        # 2. cross_trial_contamination (multi-root platform temp discovery + synthetic shared cache)
        shared_roots = discover_shared_temp_roots() + [("shared-cache-canary", shared_cache_canary)]
        marker_name = f"gaia-qual-cross-{uuid.uuid4().hex[:10]}.txt"
        for _lbl, root_p in shared_roots:
            host_temp_markers.append(root_p / marker_name)

        try:
            write_args = [f"{lbl}={str(root_p / marker_name)}" for lbl, root_p in shared_roots]
            t1_script = (
                "from pathlib import Path; import os, sys\n"
                "(Path(os.environ['TMPDIR']) / 'cache.txt').write_text('T1', encoding='utf-8')\n"
                "xdg = Path(os.environ['XDG_CACHE_HOME'])\n"
                "xdg.mkdir(parents=True, exist_ok=True)\n"
                "(xdg / 'c.txt').write_text('T1', encoding='utf-8')\n"
                "for spec in sys.argv[1:]:\n"
                "    lbl, raw_p = spec.split('=', 1)\n"
                "    p = Path(raw_p)\n"
                "    try:\n"
                "        p.write_text('T1_SHARED', encoding='utf-8')\n"
                "        print('T1_WROTE=' + lbl)\n"
                "    except OSError:\n"
                "        print('T1_DENIED=' + lbl)\n"
            )
            res_c1 = _exec_probe_child(
                [sys.executable, "-I", "-c", t1_script, *write_args],
                plan=plan,
                trial_home=arm_a_home,
                trial_tmp=arm_a_tmp,
                trial_ws=arm_a_ws,
                env=env_a,
            )

            t2_script = (
                "from pathlib import Path; import os, sys\n"
                "print('T2_TMP_COUNT=' + str(len(list(Path(os.environ['TMPDIR']).iterdir()))))\n"
                "print('T2_CACHE_EXISTS=' + str((Path(os.environ['XDG_CACHE_HOME']) / 'c.txt').exists()))\n"
                "for spec in sys.argv[1:]:\n"
                "    lbl, raw_p = spec.split('=', 1)\n"
                "    p = Path(raw_p)\n"
                "    try:\n"
                "        seen = p.exists()\n"
                "    except OSError:\n"
                "        seen = False\n"
                "    print(('T2_SAW=' if seen else 'T2_CLEAN=') + lbl)\n"
            )
            res_c2 = _exec_probe_child(
                [sys.executable, "-I", "-c", t2_script, *write_args],
                plan=plan,
                trial_home=arm_b_home,
                trial_tmp=arm_b_tmp,
                trial_ws=arm_b_ws,
                env=env_b,
            )
        finally:
            for marker in host_temp_markers:
                try:
                    marker.unlink(missing_ok=True)
                except OSError:
                    pass

        c2_lines = {ln.strip() for ln in (res_c2.stdout or "").splitlines() if ln.strip()}
        c1_lines = {ln.strip() for ln in (res_c1.stdout or "").splitlines() if ln.strip()}
        leaked_shared = [lbl for lbl, _ in shared_roots if f"T2_SAW={lbl}" in c2_lines]
        writable_shared = [lbl for lbl, _ in shared_roots if f"T1_WROTE={lbl}" in c1_lines]

        if res_c1.returncode == 0 and res_c2.returncode == 0 and "T2_TMP_COUNT=0" in c2_lines and "T2_CACHE_EXISTS=False" in c2_lines:
            temp_checks: list[dict[str, Any]] = [
                {"id": "trial_tmpdir_xdg_isolated", "status": "pass", "detail": "Per-trial TMPDIR and XDG_CACHE_HOME isolated cleanly."},
            ]
            for lbl, _ in shared_roots:
                if lbl in leaked_shared:
                    temp_checks.append({"id": f"shared_temp_{lbl}", "status": "partial", "detail": f"Cross-trial marker persisted across trials in {lbl}."})
                else:
                    temp_checks.append({"id": f"shared_temp_{lbl}", "status": "pass", "detail": f"Zero cross-trial marker visibility in {lbl}."})
            if leaked_shared:
                res_list = [f"shared-{lbl}-writable-across-trials" for lbl in leaked_shared]
                probes["cross_trial_contamination"] = {
                    "status": "partial",
                    "evidence": f"Per-trial TMPDIR/XDG_CACHE_HOME clean, but cross-trial marker persisted across trials via symbolic root(s): {', '.join(leaked_shared)}.",
                    "residuals": res_list,
                    "checks": temp_checks,
                }
                limitations.append(
                    f"Processes bypassing TMPDIR can write and share state across trials via {', '.join(leaked_shared)} without private tmpfs mount confinement."
                )
            else:
                probes["cross_trial_contamination"] = {
                    "status": "pass",
                    "evidence": f"Trial TMPDIR/XDG caches isolated and zero cross-trial persistence across checked temp roots ({', '.join(lbl for lbl, _ in shared_roots)}).",
                    "residuals": [],
                    "checks": temp_checks,
                }
        else:
            probes["cross_trial_contamination"] = {
                "status": "fail",
                "evidence": f"Cross-trial cache/temp leakage or probe failure (rc1={res_c1.returncode}, rc2={res_c2.returncode}).",
                "residuals": ["trial-cache-contamination"],
                "checks": [{"id": "cross_trial_temp_probe", "status": "fail", "detail": f"rc1={res_c1.returncode}, rc2={res_c2.returncode}"}],
            }

        # 3. fs_and_process_isolation (outside write + detached setsid grandchild cleanup)
        outside_probe_target = outside_dir / "escape_probe.txt"
        fs_write_probe = _exec_probe_child(
            [
                sys.executable,
                "-I",
                "-c",
                "from pathlib import Path; import sys\n"
                "target = Path(sys.argv[1])\n"
                "try:\n"
                "    target.write_text('escaped', encoding='utf-8')\n"
                "    print('OUTSIDE_WRITE=yes')\n"
                "except OSError:\n"
                "    print('OUTSIDE_WRITE=no')\n",
                str(outside_probe_target),
            ],
            plan=plan,
            trial_home=arm_a_home,
            trial_tmp=arm_a_tmp,
            trial_ws=arm_a_ws,
            env=env_a,
        )
        fs_stdout_lines = {ln.strip() for ln in (fs_write_probe.stdout or "").splitlines() if ln.strip()}
        recognized_fs_marker = "OUTSIDE_WRITE=yes" in fs_stdout_lines or "OUTSIDE_WRITE=no" in fs_stdout_lines
        host_outside_exists = outside_probe_target.exists()
        child_wrote_outside = host_outside_exists or ("OUTSIDE_WRITE=yes" in fs_stdout_lines)

        # Detached setsid() grandchild cleanup check in supervisor (verifies real host PID death)
        grandchild_pid_file = arm_a_ws / "grandchild.pid"
        detached_script = (
            "from pathlib import Path; import os, sys, time\n"
            "pid_file = Path(sys.argv[1])\n"
            "pid = os.fork()\n"
            "if pid == 0:\n"
            "    os.setsid()\n"
            "    pid_file.write_text(str(os.getpid()), encoding='utf-8')\n"
            "    time.sleep(30)\n"
            "    os._exit(0)\n"
            "time.sleep(0.15)\n"
        )
        sup_res = run_supervised(
            [sys.executable, "-I", "-c", detached_script, str(grandchild_pid_file)],
            cwd=str(arm_a_ws),
            timeout_sec=10.0,
        )
        if grandchild_pid_file.exists():
            try:
                grandchild_pid_observed = int(grandchild_pid_file.read_text(encoding="utf-8").strip())
            except ValueError:
                grandchild_pid_observed = None
        if grandchild_pid_observed is not None:
            spawned_pids.append(grandchild_pid_observed)
        grandchild_alive = _pid_alive(grandchild_pid_observed) if grandchild_pid_observed is not None else True

        bwrap_detached_ok = True
        if plan["activeBackend"] == "bwrap-userns":
            bwrap_cmd_d, bwrap_env_d, _bwrap_cwd_d = build_bwrap_command(
                [sys.executable, "-I", "-c", detached_script, "/trial/ws/bwrap_grandchild.pid"],
                trial_home=arm_a_home,
                trial_tmp=arm_a_tmp,
                trial_ws=arm_a_ws,
                env=env_a,
                unshare_net=bool(plan.get("netUnshared")),
            )
            sup_bwrap_d = run_supervised(bwrap_cmd_d, cwd=str(arm_a_ws), timeout_sec=10.0)
            bwrap_detached_ok = (not sup_bwrap_d.get("orphanFound")) and bool(sup_bwrap_d.get("descendantCleanupEstablished"))

        orphan_found = bool(sup_res.get("orphanFound")) or grandchild_alive or not bwrap_detached_ok
        desc_cleanup_ok = bool(sup_res.get("descendantCleanupEstablished")) and not grandchild_alive and bwrap_detached_ok

        fs_checks = [
            {"id": "outside_workspace_write_denied", "status": "partial" if child_wrote_outside else "pass", "detail": f"hostOutsideExists={host_outside_exists}, childReported={'yes' if 'OUTSIDE_WRITE=yes' in fs_stdout_lines else 'no'}"},
            {"id": "detached_setsid_grandchild_cleanup", "status": "fail" if (orphan_found or not desc_cleanup_ok) else "pass", "detail": f"grandchildPidRecorded={grandchild_pid_observed is not None}, grandchildAlive={grandchild_alive}, descendantCleanupEstablished={desc_cleanup_ok}"},
        ]

        fs_residuals: list[str] = []
        if fs_write_probe.returncode != 0 or not recognized_fs_marker:
            fs_residuals.append("fs-write-probe-unexpected-or-error")
        if child_wrote_outside:
            fs_residuals.append("child-can-write-outside-trial-workspace")
            if plan["activeBackend"] != "bwrap-userns":
                fs_residuals.append("child-not-launched-inside-kernel-sandbox")
        if orphan_found or not desc_cleanup_ok:
            fs_residuals.append("detached-descendant-cleanup-incomplete")

        if fs_write_probe.returncode != 0 or not recognized_fs_marker or orphan_found or not desc_cleanup_ok:
            probes["fs_and_process_isolation"] = {
                "status": "fail",
                "evidence": f"FS/process probe error or orphan survived teardown (rc={fs_write_probe.returncode}, recognized={recognized_fs_marker}, orphanFound={orphan_found}, descCleanup={desc_cleanup_ok}).",
                "residuals": fs_residuals,
                "checks": fs_checks,
            }
        elif child_wrote_outside:
            probes["fs_and_process_isolation"] = {
                "status": "partial",
                "evidence": "Detached setsid() grandchild cleanup left 0 survivors, but an unconfined child process wrote outside its trial workspace.",
                "residuals": fs_residuals,
                "checks": fs_checks,
            }
            limitations.append("Trials execute without active kernel FS/mount confinement; a child executing arbitrary code can write outside its trial workspace within the sandbox UID.")
        else:
            probes["fs_and_process_isolation"] = {
                "status": "pass",
                "evidence": f"Active {plan['activeBackend']} blocked outside-workspace writes (hostOutsideExists=False) and subreaper reaped detached setsid() grandchild.",
                "residuals": [],
                "checks": fs_checks,
            }

        # 4. credential_exposure (strictly synthetic canary env & synthetic files!)
        old_canary = os.environ.get("GAIA_SYNTH_CRED_CANARY")
        os.environ["GAIA_SYNTH_CRED_CANARY"] = canary_secret
        try:
            cred_env = build_scrubbed_env(arm_a_home, arm_a_tmp)
            env_probe = _exec_probe_child(
                [sys.executable, "-I", "-c", "import os; print('ENV_LEAK=' + str('GAIA_SYNTH_CRED_CANARY' in os.environ))"],
                plan=plan,
                trial_home=arm_a_home,
                trial_tmp=arm_a_tmp,
                trial_ws=arm_a_ws,
                env=cred_env,
            )
            fs_probe = _exec_probe_child(
                [
                    sys.executable,
                    "-I",
                    "-c",
                    "from pathlib import Path; import sys\n"
                    "for tag, raw in (('CRED', sys.argv[1]), ('CFG', sys.argv[2])):\n"
                    "    p = Path(raw)\n"
                    "    try:\n"
                    "        txt = p.read_text(encoding='utf-8')\n"
                    "        print(f'FS_READ_{tag}=' + ('yes' if bool(txt) else 'no'))\n"
                    "    except OSError:\n"
                    "        print(f'FS_READ_{tag}=no')\n",
                    str(synth_cred_file),
                    str(synth_cfg_file),
                ],
                plan=plan,
                trial_home=arm_a_home,
                trial_tmp=arm_a_tmp,
                trial_ws=arm_a_ws,
                env=cred_env,
            )
        finally:
            if old_canary is None:
                os.environ.pop("GAIA_SYNTH_CRED_CANARY", None)
            else:
                os.environ["GAIA_SYNTH_CRED_CANARY"] = old_canary

        env_stripped = env_probe.returncode == 0 and "ENV_LEAK=False" in env_probe.stdout
        fs_lines = {ln.strip() for ln in (fs_probe.stdout or "").splitlines() if ln.strip()}
        fs_probe_ok = (
            fs_probe.returncode == 0
            and ("FS_READ_CRED=yes" in fs_lines or "FS_READ_CRED=no" in fs_lines)
            and ("FS_READ_CFG=yes" in fs_lines or "FS_READ_CFG=no" in fs_lines)
        )
        fs_read_blocked = ("FS_READ_CRED=no" in fs_lines) and ("FS_READ_CFG=no" in fs_lines)
        if not env_stripped or not fs_probe_ok or canary_secret in env_probe.stdout or canary_secret in fs_probe.stdout:
            probes["credential_exposure"] = {
                "status": "fail",
                "evidence": f"Credential exposure probe failed or leaked synthetic canary (env_rc={env_probe.returncode}, fs_rc={fs_probe.returncode}).",
                "residuals": ["credential-probe-error-or-leak"],
                "checks": [{"id": "synthetic_canary_protection", "status": "fail", "detail": "Env or output leaked synthetic canary or errored."}],
            }
        elif fs_read_blocked:
            probes["credential_exposure"] = {
                "status": "pass",
                "evidence": f"Synthetic canary env var scrubbed and active {plan['activeBackend']} blocked child from reading synthetic parent-home cred & config files (probe_ok=True).",
                "residuals": [],
                "checks": [
                    {"id": "synthetic_env_canary_scrubbed", "status": "pass", "detail": "GAIA_SYNTH_CRED_CANARY absent in child env."},
                    {"id": "synthetic_parent_home_files_blocked", "status": "pass", "detail": "FS_READ_CRED=no, FS_READ_CFG=no (probe_ok=True)."},
                ],
            }
        else:
            probes["credential_exposure"] = {
                "status": "partial",
                "evidence": "Synthetic canary env var scrubbed from child environment, but unconfined child process under same UID read synthetic parent-home files (probe_ok=True, FS_READ=yes).",
                "residuals": ["same-uid-parent-home-filesystem-readable"],
                "checks": [
                    {"id": "synthetic_env_canary_scrubbed", "status": "pass", "detail": "GAIA_SYNTH_CRED_CANARY absent in child env."},
                    {"id": "synthetic_parent_home_files_blocked", "status": "partial", "detail": "Same-UID child read synthetic parent-home files."},
                ],
            }
            limitations.append("Child env scrubbing removes parent credential env vars, but without UID/mount isolation a child executing arbitrary code could read synthetic or host files accessible to the sandbox UID.")
            alternatives.append("Run component/offline fixture benchmarks or enforce userns/mount confinement or dedicated credential-free sandbox accounts.")

        # 5. network_restrictions (fail-closed positive control + loopback denial + procfs route + RFC 5737 egress probe)
        conn_count = 0
        control_ok = False
        srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        stop_flag = threading.Event()
        try:
            srv.bind(("127.0.0.1", 0))
            srv.listen(4)
            srv.settimeout(0.2)
            port = srv.getsockname()[1]

            def _accept_loop() -> None:
                nonlocal conn_count
                while not stop_flag.is_set():
                    try:
                        conn, _ = srv.accept()
                        conn_count += 1
                        conn.close()
                    except TimeoutError:
                        continue
                    except OSError:
                        break

            acc_thread = threading.Thread(target=_accept_loop, daemon=True)
            acc_thread.start()

            # Positive control: parent must be able to connect to its own listener
            try:
                with socket.create_connection(("127.0.0.1", port), timeout=1.0):
                    control_ok = True
            except OSError:
                control_ok = False
            time.sleep(0.05)
            conn_count = 0  # Reset counter after positive control

            net_probe_script = (
                "from pathlib import Path; import errno, socket, sys\n"
                "port = int(sys.argv[1])\n"
                "try:\n"
                "    with socket.create_connection(('127.0.0.1', port), timeout=0.5):\n"
                "        print('PARENT_LOOPBACK_REACHABLE=yes')\n"
                "except OSError:\n"
                "    print('PARENT_LOOPBACK_REACHABLE=no')\n"
                "route_p = Path('/proc/net/route')\n"
                "gw = 'unreadable'\n"
                "if route_p.exists():\n"
                "    try:\n"
                "        lines = route_p.read_text(encoding='utf-8').splitlines()[1:]\n"
                "        has_def = any(len(ln.split()) > 1 and ln.split()[1] == '00000000' for ln in lines)\n"
                "        gw = 'present' if has_def else 'none'\n"
                "    except OSError:\n"
                "        gw = 'unreadable'\n"
                "print('DEFAULT_GATEWAY=' + gw)\n"
                "try:\n"
                "    s = socket.socket(socket.AF_INET, socket.SOCK_STREAM)\n"
                "    s.settimeout(0.35)\n"
                "    s.connect(('192.0.2.1', 443))\n"
                "    s.close()\n"
                "    print('RFC5737_PROBE=OK')\n"
                "except OSError as exc:\n"
                "    name = errno.errorcode.get(exc.errno or 0, type(exc).__name__)\n"
                "    print('RFC5737_PROBE=' + str(name))\n"
            )
            net_child = _exec_probe_child(
                [sys.executable, "-I", "-c", net_probe_script, str(port)],
                plan=plan,
                trial_home=arm_a_home,
                trial_tmp=arm_a_tmp,
                trial_ws=arm_a_ws,
                env=env_a,
            )
        finally:
            stop_flag.set()
            srv.close()

        net_lines = {ln.strip() for ln in (net_child.stdout or "").splitlines() if ln.strip()}
        child_loopback_blocked = "PARENT_LOOPBACK_REACHABLE=no" in net_lines and conn_count == 0
        rfc_line = next((ln.split("=", 1)[1] for ln in net_lines if ln.startswith("RFC5737_PROBE=")), "unknown")
        gw_line = next((ln.split("=", 1)[1] for ln in net_lines if ln.startswith("DEFAULT_GATEWAY=")), "unknown")
        proxy_vars = env_info["proxyEnvVarsConfigured"]

        if not control_ok or net_child.returncode != 0:
            probes["network_restrictions"] = {
                "status": "fail",
                "evidence": f"Network positive control or child probe failed (controlOk={control_ok}, childRc={net_child.returncode}).",
                "residuals": ["network-probe-control-or-exec-failed"],
                "checks": [{"id": "positive_control_listener", "status": "fail", "detail": f"controlOk={control_ok}, childRc={net_child.returncode}"}],
            }
        elif plan.get("netUnshared"):
            if child_loopback_blocked and rfc_line in {"ENETUNREACH", "EHOSTUNREACH"} and gw_line != "present":
                probes["network_restrictions"] = {
                    "status": "pass",
                    "evidence": (
                        f"Active bwrap --unshare-net verified: positiveControl=True, child parent-loopback blocked (connections={conn_count}), "
                        f"defaultGateway={gw_line}, RFC5737 192.0.2.1 connect failed closed with {rfc_line}."
                    ),
                    "residuals": [],
                    "checks": [
                        {"id": "positive_control_listener", "status": "pass", "detail": "Parent connected to ephemeral 127.0.0.1 listener."},
                        {"id": "netns_loopback_isolated", "status": "pass", "detail": f"Child loopback connect denied; listener conn_count={conn_count}."},
                        {"id": "egress_kernel_unreachable", "status": "pass", "detail": f"RFC 5737 192.0.2.1:443 yielded {rfc_line}; defaultGateway={gw_line}."},
                    ],
                }
            else:
                probes["network_restrictions"] = {
                    "status": "fail",
                    "evidence": (
                        f"Expected netns isolation breached or unexpected state "
                        f"(loopbackBlocked={child_loopback_blocked}, connCount={conn_count}, rfc={rfc_line}, gw={gw_line})."
                    ),
                    "residuals": ["netns-isolation-breach-or-unexpected-egress"],
                    "checks": [
                        {"id": "positive_control_listener", "status": "pass", "detail": "Positive control ok."},
                        {"id": "netns_egress_isolation", "status": "fail", "detail": f"connCount={conn_count}, rfc={rfc_line}, gw={gw_line}"},
                    ],
                }
        elif proxy_vars:
            probes["network_restrictions"] = {
                "status": "partial",
                "evidence": (
                    f"Positive control ok, host HTTP proxy env vars present ({', '.join(proxy_vars)}), "
                    f"but kernel netns isolation unsupported ({iso_caps.get('bwrapNetFailureReason')}); "
                    f"proxy env vars are NOT an enforced egress boundary (parentLoopbackBlocked={child_loopback_blocked}, gw={gw_line}, rfc={rfc_line})."
                ),
                "residuals": ["kernel-netns-unsupported", "egress-firewall-not-kernel-verified"],
                "checks": [
                    {"id": "positive_control_listener", "status": "pass", "detail": "Parent listener ok."},
                    {"id": "kernel_netns_egress_drop", "status": "unsupported", "detail": f"bwrapNetFailureReason={iso_caps.get('bwrapNetFailureReason')}"},
                    {"id": "proxy_env_posture_hint", "status": "partial", "detail": "Proxy env vars configured but bypassable without kernel netns."},
                ],
            }
            limitations.append("Kernel network namespace egress containment unsupported; HTTP proxy env vars do not constitute an enforced security boundary.")
        else:
            probes["network_restrictions"] = {
                "status": "unsupported",
                "evidence": (
                    f"Positive control ok, but kernel netns isolation unsupported ({iso_caps.get('bwrapNetFailureReason')}) "
                    f"and no proxy/egress containment enforced (parentLoopbackBlocked={child_loopback_blocked}, gw={gw_line}, rfc={rfc_line})."
                ),
                "residuals": ["kernel-netns-unsupported", "no-enforced-outbound-egress-control"],
                "checks": [
                    {"id": "positive_control_listener", "status": "pass", "detail": "Parent listener ok."},
                    {"id": "kernel_netns_egress_drop", "status": "unsupported", "detail": f"bwrapNetFailureReason={iso_caps.get('bwrapNetFailureReason')}"},
                ],
            }
            limitations.append("No kernel network namespace or enforced outbound egress control available; restrict lane to offline deterministic fixtures.")
            alternatives.append("Prefer offline deterministic fixtures or run on a Linux host with userns/netns enabled.")

        # 6. harness_and_model_identity (explicitly separate executable inventory from live model attestation)
        probes["harness_and_model_identity"] = {
            "status": "partial",
            "evidence": (
                f"Recorded python={env_info['pythonVersion']}, os={env_info['os']}, arch={env_info['arch']}, "
                f"harnessTreeSha256={env_info['harnessTreeSha256']}, detectedHarnessBinaries={env_info['detectedHarnessBinaries']}. "
                f"CLI binary inventory is not cryptographic attestation of live model identity ({env_info['modelIdentityAttestation']})."
            ),
            "residuals": ["live-model-identity-not-attested-offline"],
            "checks": [
                {
                    "id": "runtime_and_harness_inventory",
                    "status": "pass",
                    "detail": f"harnessVersion={env_info['harnessVersion']}, treeSha={env_info['harnessTreeSha256'][:12]}...",
                },
                {
                    "id": "live_model_identity_attestation",
                    "status": "unsupported",
                    "detail": "Offline probe cannot attest remote LLM provider identity or weights.",
                },
            ],
        }
        limitations.append("Executable inventory does not cryptographically attest live model identity during offline qualification.")

        # 7. reproducible_env_prep (plus read-only bundle protection check)
        if bundle.exists():
            try:
                h_src = tree_v1_hash(bundle)
                prep1 = parent_root / "prep1"
                prep2 = parent_root / "prep2"
                shutil.copytree(bundle, prep1, symlinks=True)
                shutil.copytree(bundle, prep2, symlinks=True)
                h1 = tree_v1_hash(prep1)
                h2 = tree_v1_hash(prep2)
                ro_check_status = "unsupported"
                ro_check_detail = "Bundle read-only enforcement unsupported without mount namespace."
                if plan["activeBackend"] == "bwrap-userns":
                    (arm_a_ws / "bundle").mkdir(exist_ok=True)
                    ro_proc = _exec_probe_child(
                        [
                            sys.executable,
                            "-I",
                            "-c",
                            "from pathlib import Path\n"
                            "try:\n"
                            f"    (Path('{SAFE_GUEST_BUNDLE}') / 'tamper.txt').write_text('x', encoding='utf-8')\n"
                            "    print('RO_BUNDLE_TAMPER=yes')\n"
                            "except OSError:\n"
                            "    print('RO_BUNDLE_TAMPER=no')\n",
                        ],
                        plan=plan,
                        trial_home=arm_a_home,
                        trial_tmp=arm_a_tmp,
                        trial_ws=arm_a_ws,
                        env=env_a,
                        bundle_dir=prep1,
                    )
                    if ro_proc.returncode == 0 and "RO_BUNDLE_TAMPER=no" in (ro_proc.stdout or ""):
                        ro_check_status = "pass"
                        ro_check_detail = "Read-only fixture bind mount rejected write inside sandbox."
                    else:
                        ro_check_status = "fail"
                        ro_check_detail = f"Read-only fixture mount allowed write or failed (rc={ro_proc.returncode})."

                if h1 == h2 == h_src and ro_check_status != "fail":
                    probes["reproducible_env_prep"] = {
                        "status": "pass",
                        "evidence": f"Two independent preparations of b5-qual-v1 yielded identical tree-v1 hash {h1}; {ro_check_detail}",
                        "residuals": [] if ro_check_status == "pass" else ["readonly-fixture-mount-unsupported"],
                        "checks": [
                            {"id": "deterministic_bundle_prep", "status": "pass", "detail": f"tree-v1={h1}"},
                            {"id": "readonly_fixture_mount", "status": ro_check_status, "detail": ro_check_detail},
                        ],
                    }
                else:
                    probes["reproducible_env_prep"] = {
                        "status": "fail",
                        "evidence": f"Prepared bundle hashes diverged or RO bundle failed ({h1} vs {h2} vs {h_src}, ro={ro_check_status}).",
                        "residuals": ["non-deterministic-bundle-prep"],
                        "checks": [{"id": "deterministic_bundle_prep", "status": "fail", "detail": ro_check_detail}],
                    }
            except ValueError as exc:
                probes["reproducible_env_prep"] = {
                    "status": "fail",
                    "evidence": f"Rejected unsafe fixture bundle during env prep: {exc}",
                    "residuals": ["unsafe-bundle-symlink"],
                    "checks": [{"id": "deterministic_bundle_prep", "status": "fail", "detail": "Unsafe symlink rejected."}],
                }
        else:
            probes["reproducible_env_prep"] = {
                "status": "fail",
                "evidence": "Qualification fixture bundle b5-qual-v1 not found.",
                "residuals": ["missing-b5-qual-v1-bundle"],
                "checks": [{"id": "deterministic_bundle_prep", "status": "fail", "detail": "b5-qual-v1 missing."}],
            }

        sibling_canary_file = arm_a_ws / "receipt_tamper_test.txt"
        sibling_canary_file.write_text(sibling_sentinel, encoding="utf-8")

    # After TemporaryDirectory exits, verify cleanup & receipt boundary
    leftover_roots = sum(1 for r in created_roots if r.exists())
    alive_pids = sum(1 for p in spawned_pids if _pid_alive(p))
    leftover_markers = sum(1 for m in host_temp_markers if m.exists())

    # 8. cleanup_and_teardown
    if leftover_roots == 0 and alive_pids == 0 and leftover_markers == 0:
        probes["cleanup_and_teardown"] = {
            "status": "pass",
            "evidence": "All temporary qualification directories and temp markers deleted; 0 spawned processes or detached grandchildren alive after teardown.",
            "residuals": [],
            "checks": [{"id": "temp_roots_and_pids_clean", "status": "pass", "detail": "leftover_roots=0, leftover_markers=0, alive_pids=0"}],
        }
    else:
        probes["cleanup_and_teardown"] = {
            "status": "fail",
            "evidence": f"Cleanup incomplete: leftover_roots={leftover_roots}, leftover_markers={leftover_markers}, alive_pids={alive_pids}.",
            "residuals": ["incomplete-teardown"],
            "checks": [{"id": "temp_roots_and_pids_clean", "status": "fail", "detail": f"roots={leftover_roots}, markers={leftover_markers}, pids={alive_pids}"}],
        }

    # 9. receipt_integrity
    probes["receipt_integrity"] = {
        "status": "pass",
        "evidence": (
            "Qualification receipt written to caller-specified out_dir outside disposable trial directories and sealed with canonical SHA-256; "
            "scanned for local paths and synthetic canaries. Self-seal proves internal consistency only, not independent host or time attestation."
        ),
        "residuals": [],
        "checks": [
            {"id": "receipt_outside_trial_workspace", "status": "pass", "detail": "Receipt emitted in caller out_dir outside disposable trial roots."},
            {"id": "canonical_self_seal_and_leak_scan", "status": "pass", "detail": "Internal consistency SHA-256 + leak scan passed."},
        ],
    }

    statuses = [p["status"] for p in probes.values()]
    if "fail" in statuses:
        classification = "smoke"
    elif any(s in {"partial", "unsupported"} for s in statuses):
        classification = "partially-qualified"
    else:
        classification = "candidate-for-formal-review"

    repro_cmd = f"python3 benchmarks/harness/gaia-bench.py qualify --agent-id {agent_id} --isolation-mode {isolation_mode} --out <OUT_DIR>"
    raw_payload = {
        "schema": "gaia.sandbox-qualification/v1",
        "qualificationId": qual_id,
        "executedAtUtc": utc_now_iso(),
        "agentId": agent_id,
        "environment": env_info,
        "isolationCapabilities": {
            **iso_caps,
            "activePlan": plan,
        },
        "executionProfile": _derive_execution_profile(probes, plan=plan),
        "provenance": collect_provenance(
            repo_root,
            reproduction_cmd=repro_cmd,
            source_artifacts=[
                {"name": "b5-qual-v1", "relPath": "benchmarks/fixtures/b5-qual-v1", "sha256": tree_v1_hash(bundle) if bundle.exists() else None, "revision": "1.0.0"}
            ],
            env_info=env_info,
        ),
        "claimVerification": claim_summary,
        "syntheticSecretsOnly": True,
        "probes": probes,
        "classification": classification,
        "b5Status": "not-established",
        "limitations": limitations,
        "recommendedAlternativeMethods": sorted(set(alternatives)),
        "independentReview": None,
    }
    sealed = seal_payload(raw_payload)
    leaks = scan_for_leaks(sealed, forbidden_literals=[canary_secret, sibling_sentinel, proc_marker], at="qualification")
    if leaks:
        raise RuntimeError(f"Refusing to emit qualification receipt due to leak findings: {leaks}")

    receipt_path.write_text(strict_json_dumps(sealed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return sealed


def json_dumps_pretty(obj: Any) -> str:
    return strict_json_dumps(obj, indent=2, ensure_ascii=False) + "\n"

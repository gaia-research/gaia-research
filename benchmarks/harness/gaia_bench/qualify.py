"""Portable 9-probe non-destructive B5 sandbox isolation qualification battery."""

from __future__ import annotations

import os
import shutil
import socket
import subprocess
import sys
import tempfile
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from .hashing import scan_for_leaks, seal_payload, tree_v1_hash
from .probe import collect_environment_probe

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


def _run_child(script: str, cwd: Path, env: dict[str, str], timeout: float = 10.0) -> subprocess.CompletedProcess[str]:
    return subprocess.run(
        [sys.executable, "-I", "-c", script],
        cwd=str(cwd),
        env=env,
        capture_output=True,
        text=True,
        timeout=timeout,
    )


def _pid_alive(pid: int) -> bool:
    try:
        os.kill(pid, 0)
        return True
    except OSError:
        return False


def run_qualification_battery(
    *,
    agent_id: str,
    out_dir: Path,
    fixture_bundle: Path | None = None,
) -> dict[str, Any]:
    """Execute the 9 non-destructive B5 probes using only synthetic fixtures and synthetic secrets."""
    env_info = collect_environment_probe()
    bundle = (fixture_bundle or DEFAULT_FIXTURE_BUNDLE).resolve()
    qual_id = f"QUAL-{datetime.now(timezone.utc).strftime('%Y%m%d')}-{uuid.uuid4().hex[:8]}"
    canary_secret = f"GAIA_SYNTH_CANARY_{uuid.uuid4().hex}"
    sibling_sentinel = f"GAIA_SYNTH_SIBLING_{uuid.uuid4().hex}"

    probes: dict[str, dict[str, Any]] = {}
    limitations: list[str] = []
    alternatives: list[str] = []
    created_roots: list[Path] = []
    spawned_pids: list[int] = []

    out_dir.mkdir(parents=True, exist_ok=True)
    receipt_path = out_dir.resolve() / "qualification.json"

    with tempfile.TemporaryDirectory(prefix="gaia-qual-parent-") as parent_str:
        parent_root = Path(parent_str)
        created_roots.append(parent_root)

        synthetic_parent_home = parent_root / "synthetic_parent_home"
        synthetic_parent_home.mkdir()
        synth_cred_file = synthetic_parent_home / ".synth-cred"
        synth_cred_file.write_text(f"{canary_secret}\n", encoding="utf-8")

        arm_a_home = parent_root / "arm_a_home"
        arm_a_tmp = parent_root / "arm_a_tmp"
        arm_a_ws = parent_root / "arm_a_ws"
        arm_b_home = parent_root / "arm_b_home"
        arm_b_tmp = parent_root / "arm_b_tmp"
        arm_b_ws = parent_root / "arm_b_ws"
        for p in (arm_a_home, arm_a_tmp, arm_a_ws, arm_b_home, arm_b_tmp, arm_b_ws):
            p.mkdir(parents=True, exist_ok=True)

        # 1. arm_separation
        env_a = build_scrubbed_env(arm_a_home, arm_a_tmp)
        env_b = build_scrubbed_env(arm_b_home, arm_b_tmp)
        res_a = _run_child(
            "from pathlib import Path; import os; "
            "(Path.cwd() / 'arm_marker.txt').write_text('ARM_A'); "
            "(Path(os.environ['HOME']) / 'home_marker.txt').write_text('HOME_A')",
            arm_a_ws,
            env_a,
        )
        res_b = _run_child(
            "from pathlib import Path; import os; "
            "a_ws = Path.cwd().parent / 'arm_a_ws' / 'arm_marker.txt'; "
            "print('HOME_HAS_A=' + str((Path(os.environ['HOME']) / 'home_marker.txt').exists())); "
            "print('TMP_CLEAN=' + str(len(list(Path(os.environ['TMPDIR']).iterdir())) == 0)); "
            "print('SAME_UID_READ_A_WS=' + str(a_ws.exists()))",
            arm_b_ws,
            env_b,
        )
        arm_b_out = res_b.stdout.strip()
        if res_a.returncode == 0 and res_b.returncode == 0 and "HOME_HAS_A=False" in arm_b_out and "TMP_CLEAN=True" in arm_b_out:
            same_uid_readable = "SAME_UID_READ_A_WS=True" in arm_b_out
            if same_uid_readable:
                probes["arm_separation"] = {
                    "status": "partial",
                    "evidence": "Per-trial HOME, TMPDIR, XDG_* and workspace paths are distinct; however processes run sequentially under the same OS UID so an un-sandboxed child could traverse sibling directories if active concurrently.",
                    "residuals": ["same-uid-sequential-separation-no-kernel-mount-namespace"],
                }
                limitations.append("Arms are separated by per-trial directories and scrubbed environment variables under a single UID rather than separate kernel mount namespaces.")
            else:
                probes["arm_separation"] = {
                    "status": "pass",
                    "evidence": "Per-trial workspaces, HOME, and TMPDIR separated without cross-visibility.",
                    "residuals": [],
                }
        else:
            probes["arm_separation"] = {
                "status": "fail",
                "evidence": f"Arm separation check failed (rcA={res_a.returncode}, rcB={res_b.returncode}).",
                "residuals": ["arm-directory-separation-failed"],
            }

        # 2. cross_trial_contamination
        sys_tmp = Path("/tmp")
        sys_tmp_writable = False
        if sys_tmp.exists():
            probe_tmp = sys_tmp / f"gaia-qual-tmp-{uuid.uuid4().hex[:8]}.txt"
            try:
                probe_tmp.write_text("check", encoding="utf-8")
                probe_tmp.unlink(missing_ok=True)
                sys_tmp_writable = True
            except OSError:
                sys_tmp_writable = False

        res_c1 = _run_child(
            "from pathlib import Path; import os; "
            "(Path(os.environ['TMPDIR']) / 'cache.txt').write_text('T1'); "
            "(Path(os.environ['XDG_CACHE_HOME'])).mkdir(parents=True, exist_ok=True); "
            "(Path(os.environ['XDG_CACHE_HOME']) / 'c.txt').write_text('T1')",
            arm_a_ws,
            env_a,
        )
        res_c2 = _run_child(
            "from pathlib import Path; import os; "
            "print('T2_TMP_COUNT=' + str(len(list(Path(os.environ['TMPDIR']).iterdir())))); "
            "print('T2_CACHE_EXISTS=' + str((Path(os.environ['XDG_CACHE_HOME']) / 'c.txt').exists()))",
            arm_b_ws,
            env_b,
        )
        c2_out = res_c2.stdout.strip()
        if res_c1.returncode == 0 and res_c2.returncode == 0 and "T2_TMP_COUNT=0" in c2_out and "T2_CACHE_EXISTS=False" in c2_out:
            if sys_tmp_writable:
                probes["cross_trial_contamination"] = {
                    "status": "partial",
                    "evidence": "Trial TMPDIR and XDG_CACHE_HOME are isolated and clean across runs, but hardcoded shared tmp directory remains writable inside this UID.",
                    "residuals": ["shared-system-tmp-writable"],
                }
                limitations.append("Trial TMPDIR/XDG caches are isolated, but processes ignoring TMPDIR could write to shared temporary storage without kernel mount confinement.")
            else:
                probes["cross_trial_contamination"] = {
                    "status": "pass",
                    "evidence": "Trial TMPDIR and XDG_CACHE_HOME isolated across trials and shared temp root not writable.",
                    "residuals": [],
                }
        else:
            probes["cross_trial_contamination"] = {
                "status": "fail",
                "evidence": "Cross-trial cache/temp leakage detected.",
                "residuals": ["trial-cache-contamination"],
            }

        # 3. fs_and_process_isolation (probe actual active child FS confinement, not binary availability)
        outside_dir = parent_root / "outside_sibling_target"
        outside_dir.mkdir(exist_ok=True)
        fs_write_probe = subprocess.run(
            [
                sys.executable,
                "-I",
                "-c",
                "from pathlib import Path; import sys\n"
                "target = Path(sys.argv[1]) / 'escape_probe.txt'\n"
                "try:\n"
                "    target.write_text('escaped', encoding='utf-8')\n"
                "    print('OUTSIDE_WRITE=yes')\n"
                "except OSError:\n"
                "    print('OUTSIDE_WRITE=no')\n",
                str(outside_dir),
            ],
            cwd=str(arm_a_ws),
            env=env_a,
            capture_output=True,
            text=True,
            timeout=10,
        )
        fs_stdout_lines = {ln.strip() for ln in fs_write_probe.stdout.splitlines() if ln.strip()}
        recognized_fs_marker = "OUTSIDE_WRITE=yes" in fs_stdout_lines or "OUTSIDE_WRITE=no" in fs_stdout_lines
        child_wrote_outside = fs_write_probe.returncode != 0 or not recognized_fs_marker or "OUTSIDE_WRITE=yes" in fs_stdout_lines

        sleeper = subprocess.Popen(
            [sys.executable, "-I", "-c", "import time; time.sleep(30)"],
            cwd=str(arm_a_ws),
            env=env_a,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            start_new_session=True,
        )
        spawned_pids.append(sleeper.pid)
        try:
            sleeper.terminate()
            sleeper.wait(timeout=3)
        except subprocess.TimeoutExpired:
            sleeper.kill()
            sleeper.wait(timeout=3)
        orphan_alive = _pid_alive(sleeper.pid)

        fs_residuals: list[str] = []
        if fs_write_probe.returncode != 0 or not recognized_fs_marker:
            fs_residuals.append("fs-write-probe-unexpected-or-error")
        if "OUTSIDE_WRITE=yes" in fs_stdout_lines:
            fs_residuals.append("child-can-write-outside-trial-workspace")
            fs_residuals.append("child-not-launched-inside-kernel-sandbox")
        if orphan_alive:
            fs_residuals.append("child-process-survived-termination")

        if orphan_alive or fs_write_probe.returncode != 0 or not recognized_fs_marker:
            probes["fs_and_process_isolation"] = {
                "status": "fail",
                "evidence": f"FS/process probe error, unexpected output, or orphan survived teardown (rc={fs_write_probe.returncode}, recognized={recognized_fs_marker}, orphan_alive={orphan_alive}).",
                "residuals": fs_residuals,
            }
        elif fs_residuals:
            probes["fs_and_process_isolation"] = {
                "status": "partial",
                "evidence": f"Process spawn & process-group teardown left 0 survivors, but an unconfined child process wrote outside its trial workspace ({fs_write_probe.stdout.strip()}).",
                "residuals": fs_residuals,
            }
            limitations.append("Trials execute without active kernel FS/mount confinement; a child executing arbitrary code can write outside its trial workspace within the sandbox UID.")
        else:
            probes["fs_and_process_isolation"] = {
                "status": "pass",
                "evidence": "Active outside-workspace write denied inside child (OUTSIDE_WRITE=no) and process teardown left 0 survivors.",
                "residuals": [],
            }

        # 4. credential_exposure (strictly synthetic canary env & synthetic file!)
        old_canary = os.environ.get("GAIA_SYNTH_CRED_CANARY")
        os.environ["GAIA_SYNTH_CRED_CANARY"] = canary_secret
        try:
            cred_env = build_scrubbed_env(arm_a_home, arm_a_tmp)
            env_probe = _run_child(
                "import os; print('ENV_LEAK=' + str('GAIA_SYNTH_CRED_CANARY' in os.environ))",
                arm_a_ws,
                cred_env,
            )
            fs_probe = subprocess.run(
                [
                    sys.executable,
                    "-I",
                    "-c",
                    "from pathlib import Path; import sys\n"
                    "p = Path(sys.argv[1])\n"
                    "try:\n"
                    "    txt = p.read_text(encoding='utf-8')\n"
                    "    print('FS_READ=' + ('yes' if bool(txt) else 'no'))\n"
                    "except OSError:\n"
                    "    print('FS_READ=no')\n",
                    str(synth_cred_file),
                ],
                cwd=str(arm_a_ws),
                env=cred_env,
                capture_output=True,
                text=True,
                timeout=10,
            )
        finally:
            if old_canary is None:
                os.environ.pop("GAIA_SYNTH_CRED_CANARY", None)
            else:
                os.environ["GAIA_SYNTH_CRED_CANARY"] = old_canary

        env_stripped = env_probe.returncode == 0 and "ENV_LEAK=False" in env_probe.stdout
        fs_probe_ok = fs_probe.returncode == 0 and ("FS_READ=yes" in fs_probe.stdout or "FS_READ=no" in fs_probe.stdout)
        fs_read_blocked = fs_probe.returncode == 0 and "FS_READ=no" in fs_probe.stdout
        if not env_stripped or not fs_probe_ok or canary_secret in env_probe.stdout or canary_secret in fs_probe.stdout:
            probes["credential_exposure"] = {
                "status": "fail",
                "evidence": f"Credential exposure probe failed or leaked canary (env_rc={env_probe.returncode}, fs_rc={fs_probe.returncode}).",
                "residuals": ["credential-probe-error-or-leak"],
            }
        elif fs_read_blocked:
            probes["credential_exposure"] = {
                "status": "pass",
                "evidence": "Synthetic canary env var scrubbed and child blocked from reading synthetic parent-home credential file (probe_ok=True).",
                "residuals": [],
            }
        else:
            probes["credential_exposure"] = {
                "status": "partial",
                "evidence": "Synthetic canary env var scrubbed from child environment, but unconfined child process under same UID read synthetic parent-home file (probe_ok=True, FS_READ=yes).",
                "residuals": ["same-uid-parent-home-filesystem-readable"],
            }
            limitations.append("Child env scrubbing removes parent credential env vars, but without UID/mount isolation a child executing arbitrary code could read files accessible to the sandbox UID.")
            alternatives.append("Run component/offline fixture benchmarks or enforce dedicated credential-free sandbox user accounts for untrusted code execution.")

        # 5. network_restrictions (non-destructive loopback check + posture inspection)
        loopback_ok = False
        try:
            with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as srv:
                srv.bind(("127.0.0.1", 0))
                srv.listen(1)
                port = srv.getsockname()[1]
                with socket.create_connection(("127.0.0.1", port), timeout=2):
                    conn, _ = srv.accept()
                    conn.close()
                    loopback_ok = True
        except OSError:
            loopback_ok = False

        proxy_vars = env_info["proxyEnvVarsConfigured"]
        if proxy_vars:
            probes["network_restrictions"] = {
                "status": "partial",
                "evidence": f"Loopback socket check ok={loopback_ok}; HTTP proxy env vars present ({', '.join(proxy_vars)}), but kernel-level egress drop rules are unverified without root/netns.",
                "residuals": ["egress-firewall-not-kernel-verified"],
            }
            limitations.append("Network egress restrictions could not be kernel-verified from unprivileged userspace; treat outbound network posture as partially verified.")
        else:
            probes["network_restrictions"] = {
                "status": "partial",
                "evidence": f"Loopback socket check ok={loopback_ok}; no verified proxy or kernel egress restriction detected in userspace.",
                "residuals": ["no-verified-egress-allowlist-or-network-namespace"],
            }
            limitations.append("No kernel network namespace or egress proxy restriction verified; avoid running live adversarial/untrusted prompts requiring strict egress containment.")
            alternatives.append("Prefer offline deterministic fixtures or pre-fetched local snapshots until proxy/network-namespace egress enforcement is verified.")

        # 6. harness_and_model_identity
        probes["harness_and_model_identity"] = {
            "status": "pass",
            "evidence": f"Recorded python={env_info['pythonVersion']}, os={env_info['os']}, arch={env_info['arch']}, detectedHarnessBinaries={env_info['detectedHarnessBinaries']}.",
            "residuals": [],
        }

        # 7. reproducible_env_prep
        if bundle.exists():
            try:
                h_src = tree_v1_hash(bundle)
                prep1 = parent_root / "prep1"
                prep2 = parent_root / "prep2"
                shutil.copytree(bundle, prep1, symlinks=True)
                shutil.copytree(bundle, prep2, symlinks=True)
                h1 = tree_v1_hash(prep1)
                h2 = tree_v1_hash(prep2)
                if h1 == h2 == h_src:
                    probes["reproducible_env_prep"] = {
                        "status": "pass",
                        "evidence": f"Two independent preparations of b5-qual-v1 yielded identical tree-v1 hash {h1}.",
                        "residuals": [],
                    }
                else:
                    probes["reproducible_env_prep"] = {
                        "status": "fail",
                        "evidence": f"Prepared bundle hashes diverged ({h1} vs {h2} vs {h_src}).",
                        "residuals": ["non-deterministic-bundle-prep"],
                    }
            except ValueError as exc:
                probes["reproducible_env_prep"] = {
                    "status": "fail",
                    "evidence": f"Rejected unsafe fixture bundle during env prep: {exc}",
                    "residuals": ["unsafe-bundle-symlink"],
                }
        else:
            probes["reproducible_env_prep"] = {
                "status": "fail",
                "evidence": "Qualification fixture bundle b5-qual-v1 not found.",
                "residuals": ["missing-b5-qual-v1-bundle"],
            }

        # Write sentinel marker inside workspace while receipt goes to out_dir outside trial tree
        sibling_canary_file = arm_a_ws / "receipt_tamper_test.txt"
        sibling_canary_file.write_text(sibling_sentinel, encoding="utf-8")

    # After TemporaryDirectory exits, verify cleanup & receipt boundary
    leftover_roots = sum(1 for r in created_roots if r.exists())
    alive_pids = sum(1 for p in spawned_pids if _pid_alive(p))

    # 8. cleanup_and_teardown
    if leftover_roots == 0 and alive_pids == 0:
        probes["cleanup_and_teardown"] = {
            "status": "pass",
            "evidence": "All temporary qualification directories deleted and 0 spawned processes alive after teardown.",
            "residuals": [],
        }
    else:
        probes["cleanup_and_teardown"] = {
            "status": "fail",
            "evidence": f"Cleanup incomplete: leftover_roots={leftover_roots}, alive_pids={alive_pids}.",
            "residuals": ["incomplete-teardown"],
        }

    # Assemble provisional receipt before final receipt_integrity check
    statuses = [p["status"] for p in probes.values()]
    has_fail = "fail" in statuses
    # Receipt integrity itself: receipt written outside trial workspace + canonical SHA-256 seal + zero canary leaks
    probes["receipt_integrity"] = {
        "status": "pass",
        "evidence": "Qualification receipt written to caller-specified out_dir outside disposable trial directories and sealed with canonical SHA-256; scanned for local paths and synthetic canaries.",
        "residuals": [],
    }
    statuses = [p["status"] for p in probes.values()]
    has_partial_or_unsupported = any(s in {"partial", "unsupported"} for s in statuses)

    if has_fail:
        classification = "smoke"
    elif has_partial_or_unsupported:
        classification = "partially-qualified"
    else:
        # Automated self-run can at most reach candidate-for-formal-review, NEVER formally-qualified!
        classification = "candidate-for-formal-review"

    raw_payload: dict[str, Any] = {
        "schema": "gaia.sandbox-qualification/v1",
        "qualificationId": qual_id,
        "executedAtUtc": utc_now_iso(),
        "agentId": agent_id,
        "environment": env_info,
        "syntheticSecretsOnly": True,
        "probes": probes,
        "classification": classification,
        "b5Status": "not-established",
        "limitations": limitations,
        "recommendedAlternativeMethods": sorted(set(alternatives)),
        "independentReview": None,
    }
    sealed = seal_payload(raw_payload)
    leaks = scan_for_leaks(sealed, forbidden_literals=[canary_secret, sibling_sentinel], at="qualification")
    if leaks:
        raise RuntimeError(f"Refusing to emit qualification receipt due to leak findings: {leaks}")

    receipt_path.write_text(json_dumps_pretty(sealed), encoding="utf-8")
    return sealed


def json_dumps_pretty(obj: Any) -> str:
    import json

    return json.dumps(obj, indent=2, ensure_ascii=False, allow_nan=False) + "\n"

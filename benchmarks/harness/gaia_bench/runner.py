"""Portable benchmark execution engine with isolated per-trial environments."""

from __future__ import annotations

import json
import math
import os
import random
import shutil
import signal
import statistics
import subprocess
import sys
import tempfile
import time
import uuid
from datetime import datetime, timezone
from fractions import Fraction
from pathlib import Path
from typing import Any

from .contracts import validate_qualification, validate_request
from .hashing import (
    EXCLUDED_BUNDLE_NAMES,
    scan_for_leaks,
    seal_payload,
    sha256_bytes,
    strict_json_dumps,
    strict_json_loads,
    tree_v1_hash,
)
from .probe import collect_environment_probe
from .qualify import SENSITIVE_ENV_SUBSTRINGS, build_scrubbed_env


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def _parse_version_tuple(ver: str) -> tuple[int, int]:
    parts = ver.strip().split(".")
    major = int(parts[0]) if len(parts) > 0 and parts[0].isdigit() else 0
    minor = int(parts[1]) if len(parts) > 1 and parts[1].isdigit() else 0
    return major, minor


def check_environment_support(request: dict[str, Any], env_info: dict[str, Any]) -> tuple[bool, str | None]:
    env_req = request["environmentRequirements"]
    if env_req.get("vmRequired") is True:
        return False, "vmRequired=true violates Gaia no-VM policy."
    min_py = _parse_version_tuple(env_req["minPython"])
    cur_py = _parse_version_tuple(env_info["pythonVersion"])
    if cur_py < min_py:
        return False, f"Python {env_req['minPython']}+ required; observed {env_info['pythonVersion']}."
    if env_info["os"] not in env_req["allowedOS"]:
        return False, f"OS {env_info['os']!r} not in allowedOS {env_req['allowedOS']}."
    if env_info["os"] != "linux":
        return (
            False,
            f"OS {env_info['os']!r} lacks verified Linux PR_SET_CHILD_SUBREAPER procfs descendant cleanup; isolated runner requires Linux.",
        )
    if not env_info.get("tempWritable"):
        return False, "Temporary directory is not writable."
    return True, None


def _all_arms(request: dict[str, Any]) -> list[dict[str, Any]]:
    arms_obj = request["arms"]
    arms: list[dict[str, Any]] = [arms_obj["baseline"]]
    arms.extend(arms_obj.get("comparators") or [])
    arms.append(arms_obj["skillEnabled"])
    return arms


def _run_isolated_subprocess(
    cmd: list[str],
    *,
    cwd: Path,
    env: dict[str, str],
    deadline_monotonic: float,
    monitor_dir: Path | None = None,
    max_disk_bytes: int | None = None,
) -> dict[str, Any]:
    """Run a child command inside an isolated subreaper supervisor with shared monotonic deadline and RLIMIT_FSIZE + polled monitor."""
    remaining_now = deadline_monotonic - time.monotonic()
    if remaining_now <= 0.0:
        return {
            "returncode": 124,
            "stdout": "",
            "stderr": "",
            "orphanFound": False,
            "descendantCleanupEstablished": sys.platform in {"linux", "android"},
            "diskExceeded": False,
            "timedOut": True,
            "peakBytes": 0,
        }
    subreaper_script = Path(__file__).resolve().with_name("_subreaper.py")
    spec = json.dumps(
        {
            "cmd": cmd,
            "cwd": str(cwd),
            "deadlineMonotonic": float(deadline_monotonic),
            "monitorDir": str(monitor_dir) if monitor_dir else None,
            "maxDiskBytes": max_disk_bytes,
        }
    )
    try:
        sup_proc = subprocess.run(
            [sys.executable, str(subreaper_script)],
            input=spec,
            env=env,
            capture_output=True,
            text=True,
            timeout=max(2.0, remaining_now + 5.0),
        )
    except subprocess.TimeoutExpired:
        return {
            "returncode": 124,
            "stdout": "",
            "stderr": "",
            "orphanFound": False,
            "descendantCleanupEstablished": False,
            "diskExceeded": False,
            "timedOut": True,
            "peakBytes": 0,
        }
    if sup_proc.returncode != 0:
        return {
            "returncode": sup_proc.returncode,
            "stdout": sup_proc.stdout,
            "stderr": sup_proc.stderr,
            "orphanFound": False,
            "descendantCleanupEstablished": False,
            "diskExceeded": False,
            "timedOut": False,
            "peakBytes": 0,
        }
    return json.loads(sup_proc.stdout)


def _format_fraction_fixed(val: Fraction, decimals: int) -> str:
    sign = "-" if val < 0 else ""
    abs_val = -val if val < 0 else val
    scale = 10**decimals
    scaled = (abs_val.numerator * scale + abs_val.denominator // 2) // abs_val.denominator
    whole, frac = divmod(scaled, scale)
    return f"{sign}{whole}.{frac:0{decimals}d}"


def _is_finite_real(val: Any) -> bool:
    if isinstance(val, bool):
        return False
    if isinstance(val, int):
        return True
    return isinstance(val, float) and math.isfinite(val)


def _validate_eval_payload(
    obj: Any,
    *,
    expected_case_ids: set[str] | None = None,
    require_metered_cost: bool = False,
) -> tuple[bool, str]:
    """Validate structured evaluator/adapter JSON shape and internal case consistency."""
    if not isinstance(obj, dict):
        return False, "evaluator output must be a JSON object"
    passed = obj.get("passed")
    pass_rate = obj.get("passRate")
    case_results = obj.get("caseResults")
    if not isinstance(passed, bool):
        return False, "evaluator 'passed' must be a boolean"
    if not _is_finite_real(pass_rate) or not (0.0 <= pass_rate <= 1.0):
        return False, "evaluator 'passRate' must be a finite number in [0.0, 1.0]"
    if not isinstance(case_results, list) or len(case_results) == 0:
        return False, "evaluator 'caseResults' must be a non-empty array"
    seen_ids: set[str] = set()
    for idx, case in enumerate(case_results):
        if not isinstance(case, dict):
            return False, f"evaluator 'caseResults[{idx}]' must be an object"
        cid = case.get("id")
        cpass = case.get("passed")
        if not isinstance(cid, str) or not cid.strip():
            return False, f"evaluator 'caseResults[{idx}].id' must be a non-empty string"
        if cid in seen_ids:
            return False, f"evaluator 'caseResults' contains duplicate id {cid!r}"
        seen_ids.add(cid)
        if not isinstance(cpass, bool):
            return False, f"evaluator 'caseResults[{idx}].passed' must be a boolean"
    if expected_case_ids is not None and seen_ids != expected_case_ids:
        return False, f"evaluator case IDs {sorted(seen_ids)} differ from expected fixture cases {sorted(expected_case_ids)}"
    if require_metered_cost:
        cost = obj.get("meteredCostUsd")
        if not _is_finite_real(cost) or cost < 0:
            return False, "adapter must report finite non-negative numeric 'meteredCostUsd' when maxCostUsd budget applies"
    expected_passed = all(c["passed"] for c in case_results)
    if passed != expected_passed:
        return False, f"evaluator 'passed' ({passed}) disagrees with caseResults ({expected_passed})"
    expected_rate = sum(1 for c in case_results if c["passed"]) / len(case_results)
    if abs(float(pass_rate) - expected_rate) > 0.02:
        return False, f"evaluator 'passRate' ({pass_rate}) disagrees with caseResults ({expected_rate:.4f})"
    return True, "ok"


def _measure_dir_bytes(root: Path) -> int:
    total = 0
    for path in root.rglob("*"):
        try:
            if path.is_file() and not path.is_symlink():
                total += path.stat().st_size
        except OSError:
            pass
    return total


def _emit_receipt(receipt: dict[str, Any], out_dir: Path) -> dict[str, Any]:
    sealed = seal_payload(receipt)
    leaks = scan_for_leaks(sealed, at="result")
    if leaks:
        raise RuntimeError(f"Refusing to emit result receipt due to leak findings: {leaks}")
    out_dir.mkdir(parents=True, exist_ok=True)
    out_path = out_dir.resolve() / "result.json"
    out_path.write_text(strict_json_dumps(sealed, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return sealed


def run_benchmark_request(
    *,
    request_path: Path,
    repo_root: Path,
    out_dir: Path,
    agent_id: str,
    adapter_cmd: str | None = None,
    qualification_path: Path | None = None,
) -> dict[str, Any]:
    """Execute a validated benchmark request and write a sealed gaia.benchmark-result/v1 receipt."""
    raw_bytes = request_path.read_bytes()
    request_sha256 = sha256_bytes(raw_bytes)
    request = strict_json_loads(raw_bytes.decode("utf-8"))
    req_errors = validate_request(request)
    if req_errors:
        raise ValueError(f"Invalid benchmark request {request_path}: {req_errors}")

    env_info = collect_environment_probe()
    run_id = f"RUN-{datetime.now(timezone.utc).strftime('%Y%m%d%H%M%S')}-{uuid.uuid4().hex[:8]}"
    bundle_dir = (repo_root / request["fixtures"]["bundlePath"]).resolve()
    expected_bundle_sha = request["fixtures"]["bundleSha256"]

    qual_summary_ref: str | None = None
    qual_class = "smoke"
    qual_integrity = "partially-isolated"
    if qualification_path is not None:
        if not qualification_path.exists():
            raise FileNotFoundError(f"Qualification file not found: {qualification_path}")
        qual_obj = strict_json_loads(qualification_path.read_text(encoding="utf-8"))
        qual_errs = validate_qualification(qual_obj)
        if qual_errs:
            raise ValueError(f"Invalid qualification receipt {qualification_path}: {qual_errs}")
        qual_env_hash = (qual_obj.get("environment") or {}).get("envHash")
        if qual_env_hash != env_info["envHash"] or qual_obj.get("agentId") != agent_id:
            raise ValueError(
                "Qualification receipt environment/agent mismatch: expected matching envHash and agentId."
            )
        qual_summary_ref = str(qual_obj["qualificationId"])
        if qual_obj.get("classification") in {"smoke", "partially-qualified"}:
            qual_class = qual_obj["classification"]

    # Default honest B5 & axis baseline; never auto-promote to established/formally-qualified.
    b5_block = {
        "status": "not-established",
        "reason": "Portable sandbox qualification is smoke/partial only and has not been independently ratified for B5.",
        "qualificationRef": qual_summary_ref,
    }
    pub_compliance = {
        "heldClaimsUntouched": True,
        "noAutoLedgerAdmit": True,
        "noUnsolicitedUpstreamPr": True,
        "syntheticFixturesOnly": bool(request["skill"].get("isSyntheticCanary", True))
        or request["methodology"]["kind"] in {"smoke", "component-diagnostic", "sandbox-qualification"},
    }

    supported, unsupported_reason = check_environment_support(request, env_info)
    if not supported:
        receipt = {
            "schema": "gaia.benchmark-result/v1",
            "requestId": request["requestId"],
            "requestSha256": request_sha256,
            "runId": run_id,
            "agentId": agent_id,
            "executedAtUtc": utc_now_iso(),
            "status": "unsupported-environment",
            "unsupportedReason": unsupported_reason,
            "evidenceClass": "invalid",
            "b5": b5_block,
            "evidenceAxes": {
                "authenticity": "offline-component",
                "environmentIntegrity": "contaminated-or-unknown",
                "experimentalStrength": "functional-observation",
                "claimSupport": "unsupported",
            },
            "environment": env_info,
            "fixtureVerification": {
                "expectedBundleSha256": expected_bundle_sha,
                "observedBundleSha256": None,
                "matched": False,
            },
            "trials": [],
            "armSummaries": {},
            "pillars": None,
            "acceptanceResults": {
                "allMet": False,
                "checks": [
                    {
                        "criterion": "Environment meets request requirements",
                        "met": False,
                        "detail": unsupported_reason or "Unsupported environment",
                    }
                ],
            },
            "cleanupVerification": {
                "trialDirsCreated": 0,
                "trialDirsRemaining": 0,
                "orphanProcessesFound": 0,
                "clean": True,
            },
            "limitations": [unsupported_reason or "Unsupported environment"],
            "publicationCompliance": pub_compliance,
            "independentReview": None,
        }
        return _emit_receipt(receipt, out_dir)

    observed_bundle_sha = tree_v1_hash(bundle_dir) if bundle_dir.exists() else None
    if observed_bundle_sha != expected_bundle_sha:
        raise ValueError(
            f"Fixture bundle hash mismatch for {request['fixtures']['bundlePath']}: "
            f"expected {expected_bundle_sha}, got {observed_bundle_sha}"
        )

    arms = _all_arms(request)
    required_total = int(request["trialCount"]["required"])
    repeats_per_arm = max(
        int(request["trialCount"]["minimumPerArm"]),
        math.ceil(required_total / max(1, len(arms))),
    )
    max_trials_total = int(request["limits"]["maxTrialsTotal"])
    schedule: list[tuple[int, dict[str, Any]]] = []
    for rep in range(repeats_per_arm):
        for arm in arms:
            schedule.append((rep, arm))
    if len(schedule) < required_total:
        raise ValueError(f"Scheduled trials ({len(schedule)}) below trialCount.required ({required_total})")
    if len(schedule) > max_trials_total:
        raise ValueError(f"Scheduled trials ({len(schedule)}) exceed limits.maxTrialsTotal ({max_trials_total})")

    rng = random.Random(int(request["trialCount"]["randomizationSeed"]))
    rng.shuffle(schedule)

    requires_cases = any(a["executionMode"] != "sandbox-qualification" for a in arms)
    evaluator_path = bundle_dir / "evaluator.py"
    if requires_cases and not evaluator_path.exists():
        raise FileNotFoundError(f"Fixture evaluator.py not found in {bundle_dir}")

    cases_json_path = bundle_dir / "cases.json"
    expected_case_ids: set[str] | None = None
    if requires_cases:
        if not cases_json_path.exists():
            raise FileNotFoundError(f"Non-qualification fixture bundle missing required cases.json: {cases_json_path}")
        cases_data = json.loads(cases_json_path.read_text(encoding="utf-8"))
        raw_cases = cases_data.get("cases")
        if not isinstance(raw_cases, list) or len(raw_cases) == 0:
            raise ValueError(f"Fixture cases.json must contain a non-empty 'cases' array: {cases_json_path}")
        seen_case_ids: set[str] = set()
        for idx, c in enumerate(raw_cases):
            if not isinstance(c, dict) or not isinstance(c.get("id"), str) or not c["id"].strip():
                raise ValueError(f"Fixture cases.json item {idx} missing valid string 'id'")
            if c["id"] in seen_case_ids:
                raise ValueError(f"Fixture cases.json contains duplicate case id {c['id']!r}")
            seen_case_ids.add(c["id"])
        expected_case_ids = seen_case_ids

    max_disk_bytes = int(request["limits"]["maxDiskMb"]) * 1024 * 1024
    max_cost_usd = Fraction(request["limits"]["maxCostUsd"])
    cumulative_cost_usd = Fraction(0)
    disk_limit_ok = True
    cost_limit_ok = True
    budget_halted = False

    trials: list[dict[str, Any]] = []
    trial_dirs_created = 0
    trial_dirs_remaining = 0
    orphan_processes_found = 0
    pg_teardown_verified = hasattr(os, "killpg")
    descendant_cleanup_established = True
    run_deadline = time.monotonic() + float(min(int(request["limits"]["maxDurationSeconds"]), 365 * 86400))
    deadline_exceeded = False

    for trial_idx, (rep_idx, arm) in enumerate(schedule):
        if run_deadline - time.monotonic() <= 0 or budget_halted:
            if run_deadline - time.monotonic() <= 0:
                deadline_exceeded = True
            break
        arm_id = arm["armId"]
        arm_kind = arm["kind"]
        exec_mode = arm["executionMode"]

        t0 = time.monotonic()
        with tempfile.TemporaryDirectory(prefix="gaia-trial-") as trial_root_str:
            trial_root = Path(trial_root_str)
            trial_dirs_created += 1
            trial_home = trial_root / "home"
            trial_tmp = trial_root / "tmp"
            trial_ws = trial_root / "ws"
            trial_home.mkdir()
            trial_tmp.mkdir()
            # Copy only pinned bundle files (excluding __pycache__/.git/.pytest_cache) without dereferencing symlinks
            shutil.copytree(
                bundle_dir,
                trial_ws / "bundle",
                symlinks=True,
                ignore=shutil.ignore_patterns(*sorted(EXCLUDED_BUNDLE_NAMES)),
            )

            rem_budget = max(Fraction(0), max_cost_usd - cumulative_cost_usd)
            child_env = build_scrubbed_env(
                trial_home,
                trial_tmp,
                extra_env={
                    "GAIA_TRIAL_INDEX": str(trial_idx),
                    "GAIA_ARM_ID": arm_id,
                    "GAIA_ARM_KIND": arm_kind,
                    "GAIA_REMAINING_BUDGET_USD": _format_fraction_fixed(rem_budget, 6),
                },
            )
            # Double check sensitive vars cannot enter trial child env
            for k in list(child_env.keys()):
                if any(s in k.upper() for s in SENSITIVE_ENV_SUBSTRINGS):
                    child_env.pop(k, None)

            # Check shared monotonic deadline immediately before launch
            if run_deadline - time.monotonic() <= 0:
                deadline_exceeded = True
                break

            execution_ok = False
            eval_payload: dict[str, Any]

            if exec_mode == "sandbox-qualification":
                qual_out_dir = trial_ws / "qual-out"
                qual_cmd = [
                    sys.executable,
                    "-s",
                    str(Path(__file__).resolve().parents[1] / "gaia-bench.py"),
                    "qualify",
                    "--agent-id",
                    agent_id,
                    "--fixture-bundle",
                    str(trial_ws / "bundle"),
                    "--out",
                    str(qual_out_dir),
                ]
                proc = _run_isolated_subprocess(
                    qual_cmd,
                    cwd=trial_ws,
                    env=child_env,
                    deadline_monotonic=run_deadline,
                    monitor_dir=trial_root,
                    max_disk_bytes=max_disk_bytes,
                )
                if proc.get("timedOut"):
                    deadline_exceeded = True
                if proc.get("diskExceeded"):
                    disk_limit_ok = False
                if proc["orphanFound"]:
                    orphan_processes_found += 1
                if not proc.get("descendantCleanupEstablished"):
                    descendant_cleanup_established = False
                qual_file = qual_out_dir / "qualification.json"
                if proc["returncode"] != 0 or not qual_file.exists():
                    eval_payload = {
                        "passed": False,
                        "passRate": 0.0,
                        "caseResults": [
                            {
                                "id": "qual-exec",
                                "passed": False,
                                "detail": f"returncode={proc['returncode']}, qualExists={qual_file.exists()}",
                            }
                        ],
                    }
                else:
                    qual_receipt = json.loads(qual_file.read_text(encoding="utf-8"))
                    probe_cases = [
                        {
                            "id": name,
                            "status": p["status"],
                            "passed": p["status"] in {"pass", "partial"},
                        }
                        for name, p in qual_receipt["probes"].items()
                    ]
                    pass_count = sum(1 for c in probe_cases if c["passed"])
                    execution_ok = all(p["status"] != "fail" for p in qual_receipt["probes"].values())
                    eval_payload = {
                        "passed": all(c["passed"] for c in probe_cases),
                        "passRate": round(pass_count / max(1, len(probe_cases)), 4),
                        "caseResults": probe_cases,
                    }
            elif exec_mode == "agent-adapter":
                if not adapter_cmd:
                    raise RuntimeError(
                        f"Arm '{arm_id}' requires executionMode='agent-adapter', pass --adapter-cmd."
                    )
                out_json_path = trial_ws / "eval-output.json"
                cmd = [
                    adapter_cmd,
                    "--request",
                    str(request_path.resolve()),
                    "--arm-id",
                    arm_id,
                    "--bundle-dir",
                    str(trial_ws / "bundle"),
                    "--out-json",
                    str(out_json_path),
                ]
                proc = _run_isolated_subprocess(
                    cmd,
                    cwd=trial_ws,
                    env=child_env,
                    deadline_monotonic=run_deadline,
                    monitor_dir=trial_root,
                    max_disk_bytes=max_disk_bytes,
                )
                if proc.get("timedOut"):
                    deadline_exceeded = True
                if proc.get("diskExceeded"):
                    disk_limit_ok = False
                if proc["orphanFound"]:
                    orphan_processes_found += 1
                if not proc.get("descendantCleanupEstablished"):
                    descendant_cleanup_established = False
                if proc["returncode"] != 0 or not out_json_path.exists():
                    cost_limit_ok = False
                    budget_halted = True
                    eval_payload = {
                        "passed": False,
                        "passRate": 0.0,
                        "caseResults": [
                            {
                                "id": "adapter-exec",
                                "passed": False,
                                "detail": f"returncode={proc['returncode']}, outJsonExists={out_json_path.exists()}",
                            }
                        ],
                    }
                else:
                    try:
                        raw_eval = strict_json_loads(out_json_path.read_text(encoding="utf-8"))
                        shape_ok, shape_reason = _validate_eval_payload(
                            raw_eval,
                            expected_case_ids=expected_case_ids,
                            require_metered_cost=True,
                        )
                        if shape_ok:
                            eval_payload = raw_eval
                            trial_cost = Fraction(raw_eval["meteredCostUsd"])
                            cumulative_cost_usd += trial_cost
                            if cumulative_cost_usd > max_cost_usd:
                                cost_limit_ok = False
                                budget_halted = True
                            else:
                                execution_ok = True
                        else:
                            cost_limit_ok = False
                            budget_halted = True
                            eval_payload = {
                                "passed": False,
                                "passRate": 0.0,
                                "caseResults": [{"id": "adapter-shape", "passed": False, "detail": shape_reason}],
                            }
                    except (json.JSONDecodeError, ValueError, OSError) as exc:
                        cost_limit_ok = False
                        budget_halted = True
                        eval_payload = {
                            "passed": False,
                            "passRate": 0.0,
                            "caseResults": [{"id": "adapter-json", "passed": False, "detail": str(exc)}],
                        }
            else:
                eval_cmd = [
                    sys.executable,
                    "-I",
                    str(trial_ws / "bundle" / "evaluator.py"),
                    "--arm-id",
                    arm_id,
                    "--bundle-dir",
                    str(trial_ws / "bundle"),
                    "--trial-index",
                    str(trial_idx),
                ]
                proc = _run_isolated_subprocess(
                    eval_cmd,
                    cwd=trial_ws,
                    env=child_env,
                    deadline_monotonic=run_deadline,
                    monitor_dir=trial_root,
                    max_disk_bytes=max_disk_bytes,
                )
                if proc.get("timedOut"):
                    deadline_exceeded = True
                if proc.get("diskExceeded"):
                    disk_limit_ok = False
                if proc["orphanFound"]:
                    orphan_processes_found += 1
                if not proc.get("descendantCleanupEstablished"):
                    descendant_cleanup_established = False
                if proc["returncode"] != 0:
                    eval_payload = {
                        "passed": False,
                        "passRate": 0.0,
                        "caseResults": [{"id": "runner-exec", "passed": False, "detail": f"exit={proc['returncode']}"}],
                    }
                else:
                    try:
                        raw_eval = strict_json_loads(proc["stdout"])
                        shape_ok, shape_reason = _validate_eval_payload(raw_eval, expected_case_ids=expected_case_ids)
                        if shape_ok:
                            eval_payload = raw_eval
                            execution_ok = True
                        else:
                            eval_payload = {
                                "passed": False,
                                "passRate": 0.0,
                                "caseResults": [{"id": "runner-shape", "passed": False, "detail": shape_reason}],
                            }
                    except (json.JSONDecodeError, ValueError) as exc:
                        eval_payload = {
                            "passed": False,
                            "passRate": 0.0,
                            "caseResults": [{"id": "runner-json", "passed": False, "detail": str(exc)}],
                        }

            trial_disk_bytes = max(_measure_dir_bytes(trial_root), int(proc.get("peakBytes") or 0))
            if trial_disk_bytes > max_disk_bytes:
                disk_limit_ok = False
                execution_ok = False
            duration_ms = int((time.monotonic() - t0) * 1000)

        if Path(trial_root_str).exists():
            trial_dirs_remaining += 1

        trials.append(
            {
                "trialIndex": trial_idx,
                "repeat": rep_idx,
                "armId": arm_id,
                "armKind": arm_kind,
                "executionMode": exec_mode,
                "executionOk": execution_ok,
                "passed": bool(eval_payload.get("passed", False)),
                "passRate": float(eval_payload.get("passRate", 0.0)),
                "durationMs": duration_ms,
                "caseResults": list(eval_payload.get("caseResults") or []),
                "cleanupOk": not Path(trial_root_str).exists(),
            }
        )

    arm_summaries: dict[str, dict[str, Any]] = {}
    for arm in arms:
        aid = arm["armId"]
        rows = [t for t in trials if t["armId"] == aid]
        rates = [t["passRate"] for t in rows]
        durs = [t["durationMs"] for t in rows]
        arm_summaries[aid] = {
            "armKind": arm["kind"],
            "trials": len(rows),
            "meanPassRate": round(statistics.fmean(rates), 4) if rows else 0.0,
            "allPassedCount": sum(1 for t in rows if t["passed"]),
            "medianDurationMs": round(statistics.median(durs), 2) if durs else 0.0,
        }

    baseline_id = request["arms"]["baseline"]["armId"]
    skill_id = request["arms"]["skillEnabled"]["armId"]
    baseline_rate = arm_summaries[baseline_id]["meanPassRate"]
    skill_rate = arm_summaries[skill_id]["meanPassRate"]
    all_exec_ok = all(t["executionOk"] for t in trials)

    acceptance_checks: list[dict[str, Any]] = [
        {
            "criterion": "Fixture bundle SHA-256 verified",
            "met": True,
            "detail": f"tree-v1 digest matched {expected_bundle_sha}",
        },
        {
            "criterion": "Required trial counts completed within deadline and with clean execution exit",
            "met": (
                not deadline_exceeded
                and time.monotonic() <= run_deadline
                and len(trials) >= required_total
                and all(arm_summaries[a["armId"]]["trials"] >= repeats_per_arm for a in arms)
                and all_exec_ok
            ),
            "detail": f"{len(trials)}/{required_total} trials completed ({repeats_per_arm} min/arm), allExecutionOk={all_exec_ok}, deadlineExceeded={deadline_exceeded or time.monotonic() > run_deadline}.",
        },
        {
            "criterion": "Per-trial temp/home directories and process groups cleaned up",
            "met": trial_dirs_remaining == 0 and orphan_processes_found == 0 and descendant_cleanup_established,
            "detail": f"created={trial_dirs_created}, remaining={trial_dirs_remaining}, orphans={orphan_processes_found}, descendantCleanupEstablished={descendant_cleanup_established}.",
        },
        {
            "criterion": "Post-run self-reported cost reconciliation and best-effort userspace disk monitoring (RLIMIT_FSIZE + polled tree)",
            "met": disk_limit_ok and cost_limit_ok,
            "detail": (
                f"observedDiskWithinCap={disk_limit_ok} (cap={request['limits']['maxDiskMb']}MB, osFilesystemQuotaEnforced=False), "
                f"postRunReportedCostWithinCap={cost_limit_ok} "
                f"(selfReportedSpent=${_format_fraction_fixed(cumulative_cost_usd, 4)}, "
                f"cap=${_format_fraction_fixed(max_cost_usd, 4)}, midRunProviderBillingCapEnforced=False)."
            ),
        },
    ]

    expected = request["fixtures"]["expectedOutcomes"]
    if request["methodology"]["kind"] != "sandbox-qualification":
        b_min, b_max = expected["baselinePassRateRange"]
        s_min, s_max = expected["skillEnabledPassRateRange"]
        range_ok = (b_min <= baseline_rate <= b_max) and (s_min <= skill_rate <= s_max)
        placebo_ids = [c["armId"] for c in request["arms"].get("comparators", []) if c["kind"] == "route-matched-placebo"]
        placebo_rate = arm_summaries[placebo_ids[0]]["meanPassRate"] if placebo_ids else baseline_rate
        max_delta = expected.get("placeboMaxDeltaPassRate")
        delta_ok = True if max_delta is None else abs(placebo_rate - baseline_rate) <= max_delta
        acceptance_checks.append(
            {
                "criterion": "Expected baseline, placebo, and skill-enabled pass-rate ranges satisfied",
                "met": range_ok and delta_ok and skill_rate > baseline_rate,
                "detail": f"baseline={baseline_rate} (expected [{b_min},{b_max}]), placebo={placebo_rate}, skillEnabled={skill_rate} (expected [{s_min},{s_max}])",
            }
        )

    all_met = all(c["met"] for c in acceptance_checks)
    overall_status = "completed" if all_met else "failed"
    used_adapter = any(t["executionMode"] == "agent-adapter" and t["executionOk"] for t in trials)
    # Automated harness cannot independently attest live runtime provenance for arbitrary adapter binaries.
    authenticity = "unverified-adapter" if used_adapter else "offline-component"

    # Offline smoke and component runs only populate armSummaries, never fabricated 4-pillar GSB totals.
    pillars = None

    limitations = [
        "b5.status remains 'not-established'; offline/local execution does not establish formal B5 container isolation.",
        "Userspace disk enforcement combines per-file RLIMIT_FSIZE with polled directory/stdio checks (osFilesystemQuotaEnforced=False); multiple unlinked open files cannot be quota-blocked without root/cgroup.",
        "Cost caps on agent-adapter runs are checked post-run against self-reported meteredCostUsd and halt subsequent trials on breach; single-invocation mid-flight spend caps require provider-side controls.",
        "Exploratory research receipt only; does not admit Arbor ledger records or alter Trust Magnitude grades.",
    ]

    receipt = {
        "schema": "gaia.benchmark-result/v1",
        "requestId": request["requestId"],
        "requestSha256": request_sha256,
        "runId": run_id,
        "agentId": agent_id,
        "executedAtUtc": utc_now_iso(),
        "status": overall_status,
        "unsupportedReason": None,
        "evidenceClass": "smoke" if qual_class == "smoke" else "partially-qualified",
        "b5": b5_block,
        "evidenceAxes": {
            "authenticity": authenticity,
            "environmentIntegrity": qual_integrity,
            "experimentalStrength": "repeated-controlled-comparison" if len(trials) >= 6 else "exploratory-comparison",
            "claimSupport": "qualified" if all_met else "inconclusive",
        },
        "environment": env_info,
        "fixtureVerification": {
            "expectedBundleSha256": expected_bundle_sha,
            "observedBundleSha256": observed_bundle_sha,
            "matched": True,
        },
        "trials": trials,
        "armSummaries": arm_summaries,
        "pillars": pillars,
        "acceptanceResults": {
            "allMet": all_met,
            "checks": acceptance_checks,
        },
        "cleanupVerification": {
            "trialDirsCreated": trial_dirs_created,
            "trialDirsRemaining": trial_dirs_remaining,
            "orphanProcessesFound": orphan_processes_found,
            "processGroupTeardownVerified": pg_teardown_verified,
            "descendantCleanupEstablished": descendant_cleanup_established,
            "diskLimitMode": "rlimit-fsize-plus-polled-trial-and-stdio-monitor",
            "osFilesystemQuotaEnforced": False,
            "clean": trial_dirs_remaining == 0 and orphan_processes_found == 0 and descendant_cleanup_established,
        },
        "limitations": limitations,
        "publicationCompliance": pub_compliance,
        "independentReview": None,
    }
    return _emit_receipt(receipt, out_dir)

"""Comprehensive unit and end-to-end tests for gaia-bench."""

from __future__ import annotations

import copy
import json
import os
import shutil
import sys
import tempfile
import unittest
from datetime import datetime, timedelta, timezone
from pathlib import Path

HARNESS_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = HARNESS_DIR.parents[1]
sys.path.insert(0, str(HARNESS_DIR))

from gaia_bench.claims import evaluate_issue_claim, summarize_claim_verdict, validate_claim_verdict
from gaia_bench.contracts import (
    validate_qualification,
    validate_request,
    validate_result,
)
from gaia_bench.hashing import (
    harness_source_tree_hash,
    scan_for_leaks,
    seal_payload,
    sha256_bytes,
    strict_json_dumps,
    strict_json_loads,
    tree_v1_hash,
    verify_seal,
)
from gaia_bench.isolation import _python_ro_binds, _system_mount_home_masks, build_bwrap_command, discover_shared_temp_roots, resolve_isolation_plan
from gaia_bench.probe import _normalize_os, collect_environment_probe
from gaia_bench.qualify import build_scrubbed_env, run_qualification_battery
from gaia_bench.runner import _format_fraction_fixed, run_benchmark_request


class TestHashingAndContracts(unittest.TestCase):
    def test_tree_v1_hash_determinism_and_symlink_rejection(self) -> None:
        smoke_dir = REPO_ROOT / "benchmarks" / "fixtures" / "smoke-v1"
        self.assertEqual(tree_v1_hash(smoke_dir), tree_v1_hash(smoke_dir))
        with tempfile.TemporaryDirectory() as tmp:
            tdir = Path(tmp)
            target = tdir / "outside.txt"
            target.write_text("secret", encoding="utf-8")
            bundle = tdir / "bundle"
            bundle.mkdir()
            (bundle / "link.txt").symlink_to(target)
            with self.assertRaises(ValueError):
                tree_v1_hash(bundle)

    def test_all_checked_in_requests_valid_and_pinned(self) -> None:
        req_dir = REPO_ROOT / "benchmarks" / "requests"
        req_files = sorted(req_dir.glob("BREQ-*.json"))
        self.assertGreaterEqual(len(req_files), 5)
        for rf in req_files:
            data = json.loads(rf.read_text(encoding="utf-8"))
            errors = validate_request(data)
            self.assertEqual(errors, [], f"{rf.name} validation errors: {errors}")
            bundle_dir = REPO_ROOT / data["fixtures"]["bundlePath"]
            self.assertEqual(
                tree_v1_hash(bundle_dir),
                data["fixtures"]["bundleSha256"],
                f"bundleSha256 mismatch for {rf.name}",
            )

    def test_request_rejects_vm_and_missing_fields(self) -> None:
        req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json").read_text())
        bad_vm = copy.deepcopy(req)
        bad_vm["environmentRequirements"]["vmRequired"] = True
        self.assertTrue(any("vmRequired" in e for e in validate_request(bad_vm)))

        bad_leak = copy.deepcopy(req)
        bad_leak["title"] = "Leak test /Users/alice/.ssh/id_rsa"
        self.assertTrue(any("local path leak" in e for e in validate_request(bad_leak)))

        dup_arm = copy.deepcopy(req)
        dup_arm["arms"]["skillEnabled"]["armId"] = dup_arm["arms"]["baseline"]["armId"]
        self.assertTrue(any("duplicate armId" in e for e in validate_request(dup_arm)))

        # Nested additionalProperties and schema constraints must match JSON Schema Draft 7
        for mut_name, mut_fn in [
            ("skill.extra", lambda r: r["skill"].__setitem__("extra", "nope")),
            ("methodology.extra", lambda r: r["methodology"].__setitem__("extra", 1)),
            ("methodology.gsbAlignment.extra", lambda r: r["methodology"]["gsbAlignment"].__setitem__("extra", True)),
            ("methodology.arborAlignment.extra", lambda r: r["methodology"]["arborAlignment"].__setitem__("extra", "x")),
            ("arms.extra", lambda r: r["arms"].__setitem__("extra", "x")),
            ("arms.baseline.extra", lambda r: r["arms"]["baseline"].__setitem__("extra", "x")),
            ("fixtures.extra", lambda r: r["fixtures"].__setitem__("extra", "x")),
            ("fixtures.expectedOutcomes.extra", lambda r: r["fixtures"]["expectedOutcomes"].__setitem__("extra", "x")),
            ("trialCount.extra", lambda r: r["trialCount"].__setitem__("extra", "x")),
            ("environmentRequirements.extra", lambda r: r["environmentRequirements"].__setitem__("extra", "x")),
            ("allowedToolsAndPermissions.extra", lambda r: r["allowedToolsAndPermissions"].__setitem__("extra", "x")),
            ("isolationRequirements.extra", lambda r: r["isolationRequirements"].__setitem__("extra", "x")),
            ("limits.extra", lambda r: r["limits"].__setitem__("extra", "x")),
            ("evidenceAndResultSchema.extra", lambda r: r["evidenceAndResultSchema"].__setitem__("extra", "x")),
            ("reportingDestination.extra", lambda r: r["reportingDestination"].__setitem__("extra", "x")),
            ("publicationRestrictions.extra", lambda r: r["publicationRestrictions"].__setitem__("extra", "x")),
            ("lifecycle.extra", lambda r: r["lifecycle"].__setitem__("extra", "x")),
            ("bad-pillar", lambda r: r["methodology"]["gsbAlignment"].__setitem__("pillarsEvaluated", ["bogus"])),
            ("bad-createdAt-offset-seconds", lambda r: r.__setitem__("createdAt", "2026-01-01T12:30+01:00:30")),
            ("bad-createdAt-tz-min", lambda r: r.__setitem__("createdAt", "2026-01-01T12:00:00+12:99")),
            ("bad-createdAt-tz-hr", lambda r: r.__setitem__("createdAt", "2026-01-01T12:00:00+25:00")),
            ("bad-createdAt-missing-seconds", lambda r: r.__setitem__("createdAt", "2026-01-01T12:30Z")),
            ("bad-createdAt-cal", lambda r: r.__setitem__("createdAt", "2026-02-30T12:00:00Z")),
            ("short-title", lambda r: r.__setitem__("title", "abc")),
            ("bad-tools-type", lambda r: r["allowedToolsAndPermissions"].__setitem__("allowedTools", "not-a-list")),
            ("empty-artifacts", lambda r: r["evidenceAndResultSchema"].__setitem__("requiredArtifacts", [])),
            ("unhashable-meth-kind", lambda r: r["methodology"].__setitem__("kind", [])),
            ("unhashable-b5target", lambda r: r["methodology"]["arborAlignment"].__setitem__("b5TargetStatus", {})),
            ("unhashable-arm-kind", lambda r: r["arms"]["baseline"].__setitem__("kind", [])),
            ("unhashable-arm-route", lambda r: r["arms"]["baseline"].__setitem__("route", {})),
            ("unhashable-os", lambda r: r["environmentRequirements"].__setitem__("allowedOS", [["linux"]])),
            ("unhashable-priv", lambda r: r["environmentRequirements"].__setitem__("privilegesRequired", [])),
            ("unhashable-target-class", lambda r: r["isolationRequirements"].__setitem__("targetClass", {})),
            ("unhashable-lifecycle", lambda r: r["lifecycle"].__setitem__("state", [])),
            ("unhashable-pillar", lambda r: r["methodology"]["gsbAlignment"].__setitem__("pillarsEvaluated", [["performance"]])),
            ("nan-maxCostUsd", lambda r: r["limits"].__setitem__("maxCostUsd", float("nan"))),
            ("inf-delta", lambda r: r["fixtures"]["expectedOutcomes"].__setitem__("placeboMaxDeltaPassRate", float("inf"))),
        ]:
            bad_req = copy.deepcopy(req)
            mut_fn(bad_req)
            errs = validate_request(bad_req)
            self.assertTrue(errs, f"expected schema parity validation error for {mut_name}")

        # Non-finite JSON constants and exponent float overflows must fail closed at JSON parsing/serialization boundaries
        nan_json = (REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json").read_text().replace(
            '"maxCostUsd": 0.0', '"maxCostUsd": NaN'
        )
        with self.assertRaises(ValueError):
            strict_json_loads(nan_json)
        with self.assertRaises(ValueError):
            strict_json_loads('{"x": 1e999}')
        with self.assertRaises(ValueError):
            strict_json_dumps({"x": float("nan")})

        # Huge integers (10**400) must validate cleanly without OverflowError
        big_req = copy.deepcopy(req)
        big_req["limits"]["maxCostUsd"] = 10**400
        big_req["fixtures"]["expectedOutcomes"]["placeboMaxDeltaPassRate"] = 10**400
        self.assertEqual(validate_request(big_req), [])

        # Ordinary (non-secret) extra keys must trigger schema unknown-field errors specifically
        ordinary_extra = copy.deepcopy(req)
        ordinary_extra["extraTopProp"] = 1
        ordinary_extra["skill"]["extraSkillProp"] = "bad"
        ordinary_errs = "\n".join(validate_request(ordinary_extra))
        self.assertIn("unknown top-level request field(s)", ordinary_errs)
        self.assertIn("request.skill contains 1 unknown field(s)", ordinary_errs)

        # Validator diagnostics must never echo untrusted secret keys or invalid enum values
        secret_key = "ghp_secretKeyShouldNotAppear1234567890"
        secret_enum = "sk-secretEnumShouldNotAppear9876543210"
        leak_req = copy.deepcopy(req)
        leak_req[secret_key] = "unexpected-root"
        leak_req["skill"][secret_key] = "unexpected-nested"
        leak_req["arms"]["baseline"]["kind"] = secret_enum
        leak_req["arms"]["baseline"]["route"] = secret_enum
        leak_req["arms"]["baseline"]["executionMode"] = secret_enum
        leak_errs = "\n".join(validate_request(leak_req))
        self.assertTrue(leak_errs)
        self.assertNotIn(secret_key, leak_errs)
        self.assertNotIn(secret_enum, leak_errs)

    def test_scan_for_leaks_catches_arbitrary_unix_paths_and_dict_keys(self) -> None:
        self.assertTrue(scan_for_leaks({"msg": "see /root/.ssh/id_rsa"}))
        self.assertTrue(scan_for_leaks({"msg": "read /srv/internal/token"}))
        key_findings = scan_for_leaks(
            {
                "/Users/alice/secret": {"nested/canary": "SYNTH_CANARY_KEY_999"},
                "ghp_1234567890abcdef1234567890abcdef1234": {"inner": "/Users/bob/private"},
            },
            forbidden_literals=["SYNTH_CANARY_KEY_999"],
        )
        self.assertGreaterEqual(len(key_findings), 4)
        joined = "\n".join(key_findings)
        for sensitive in (
            "/Users/alice/secret",
            "SYNTH_CANARY_KEY_999",
            "ghp_1234567890abcdef1234567890abcdef1234",
            "/Users/bob/private",
        ):
            self.assertNotIn(sensitive, joined)
        self.assertEqual(scan_for_leaks({"skill": "gaia-research/fuse", "url": "https://github.com/gaia-research/skill-fuse"}), [])


class TestProbeAndQualification(unittest.TestCase):
    def test_probe_privacy_safe(self) -> None:
        env = collect_environment_probe()
        self.assertEqual(len(env["envHash"]), 64)
        self.assertIn(env["os"], {"linux", "darwin", "windows"})

    def test_scrubbed_env_strips_sensitive_vars(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            p = Path(tmp)
            old_val = os.environ.get("TEST_SYNTH_TOKEN")
            os.environ["TEST_SYNTH_TOKEN"] = "secret-value"
            try:
                env = build_scrubbed_env(p / "h", p / "t", extra_env={"FIXTURE_API_KEY": "nope", "ARBOR_ARM": "ok"})
            finally:
                if old_val is None:
                    os.environ.pop("TEST_SYNTH_TOKEN", None)
                else:
                    os.environ["TEST_SYNTH_TOKEN"] = old_val
            self.assertNotIn("TEST_SYNTH_TOKEN", env)
            self.assertNotIn("FIXTURE_API_KEY", env)
            self.assertEqual(env.get("ARBOR_ARM"), "ok")

    def test_qualify_battery_executes_all_nine_probes_honestly(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "qual-out"
            receipt = run_qualification_battery(agent_id="nova-test", out_dir=out_dir)
            self.assertEqual(receipt["b5Status"], "not-established")
            self.assertNotEqual(receipt["classification"], "formally-qualified")
            self.assertEqual(len(receipt["probes"]), 9)
            self.assertIsNone(receipt["independentReview"])
            self.assertIn("probe_ok=True", receipt["probes"]["credential_exposure"]["evidence"])
            self.assertEqual(receipt["probes"]["harness_and_model_identity"]["status"], "partial")
            self.assertEqual(receipt["provenance"]["attestationScope"], "self-sealed-unattested")
            self.assertEqual(len(receipt["provenance"]["harnessTreeSha256"]), 64)
            active_backend = receipt["isolationCapabilities"]["activePlan"]["activeBackend"]
            if active_backend == "none-same-uid":
                self.assertIn("child-not-launched-inside-kernel-sandbox", receipt["probes"]["fs_and_process_isolation"]["residuals"])
                self.assertEqual(receipt["executionProfile"]["recommendedLane"], "bounded-credential-free-offline-exploratory")
            else:
                self.assertEqual(receipt["probes"]["fs_and_process_isolation"]["status"], "pass")
                self.assertEqual(receipt["probes"]["arm_separation"]["status"], "pass")
            self.assertEqual(validate_qualification(receipt), [])

            # Explicit unconfined mode always exercises and exposes same-UID limits
            unconf_dir = Path(tmp) / "qual-unconf"
            unconf = run_qualification_battery(agent_id="nova-test", out_dir=unconf_dir, isolation_mode="unconfined")
            self.assertIn("child-not-launched-inside-kernel-sandbox", unconf["probes"]["fs_and_process_isolation"]["residuals"])
            self.assertEqual(unconf["executionProfile"]["recommendedLane"], "bounded-credential-free-offline-exploratory")
            self.assertEqual(validate_qualification(unconf), [])

            # Tamper checks: forbidding self-promotion & seal tampering
            promoted = copy.deepcopy(receipt)
            promoted["b5Status"] = "established"
            promoted = seal_payload(promoted)
            errs = validate_qualification(promoted)
            self.assertTrue(any("established" in e for e in errs))

            tampered = copy.deepcopy(receipt)
            tampered["agentId"] = "other-agent"
            ok, _ = verify_seal(tampered)
            self.assertFalse(ok)


class TestRunnerAndClaims(unittest.TestCase):
    def test_smoke_request_end_to_end(self) -> None:
        from fractions import Fraction

        self.assertEqual(_format_fraction_fixed(Fraction(0), 6), "0.000000")
        self.assertEqual(_format_fraction_fixed(Fraction(1, 3), 6), "0.333333")
        self.assertEqual(_format_fraction_fixed(Fraction("1.25"), 4), "1.2500")
        self.assertEqual(_format_fraction_fixed(Fraction(10**400), 4), f"{10**400}.0000")
        req_path = REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json"
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "smoke-out"
            receipt = run_benchmark_request(
                request_path=req_path,
                repo_root=REPO_ROOT,
                out_dir=out_dir,
                agent_id="nova-test",
            )
            self.assertEqual(receipt["status"], "completed")
            self.assertEqual(receipt["b5"]["status"], "not-established")
            self.assertTrue(receipt["acceptanceResults"]["allMet"])
            self.assertTrue(receipt["cleanupVerification"]["clean"])
            self.assertEqual(receipt["cleanupVerification"]["trialDirsRemaining"], 0)
            self.assertLess(receipt["armSummaries"]["smoke-baseline"]["meanPassRate"], 0.6)
            self.assertLessEqual(receipt["armSummaries"]["smoke-placebo-route-matched"]["meanPassRate"], 0.6)
            self.assertEqual(receipt["armSummaries"]["smoke-skill-enabled"]["meanPassRate"], 1.0)
            self.assertEqual(validate_result(receipt), [])

    def test_fuse_request_end_to_end(self) -> None:
        req_path = REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0003-GAIA-FUSE.json"
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "fuse-out"
            receipt = run_benchmark_request(
                request_path=req_path,
                repo_root=REPO_ROOT,
                out_dir=out_dir,
                agent_id="nova-test",
            )
            self.assertEqual(receipt["status"], "completed")
            self.assertGreater(
                receipt["armSummaries"]["fuse-skill-enabled"]["meanPassRate"],
                receipt["armSummaries"]["fuse-baseline-grep"]["meanPassRate"],
            )
            self.assertEqual(validate_result(receipt), [])

    def test_qualification_request_runs_end_to_end_via_runner(self) -> None:
        req_path = REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0002-NOVA-B5-QUAL.json"
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "b5-req-out"
            receipt = run_benchmark_request(
                request_path=req_path,
                repo_root=REPO_ROOT,
                out_dir=out_dir,
                agent_id="nova-test",
            )
            self.assertEqual(receipt["status"], "completed")
            self.assertEqual(receipt["b5"]["status"], "not-established")
            self.assertTrue(receipt["acceptanceResults"]["allMet"])
            self.assertEqual(len(receipt["trials"]), 2)
            self.assertEqual(validate_result(receipt), [])

    def test_agent_adapter_reads_out_json_and_sweeps_process_group(self) -> None:
        req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0003-GAIA-FUSE.json").read_text())
        req["arms"]["baseline"]["executionMode"] = "agent-adapter"
        req["arms"]["comparators"] = []
        req["arms"]["skillEnabled"]["executionMode"] = "agent-adapter"
        req["trialCount"]["minimumPerArm"] = 1
        req["trialCount"]["required"] = 2

        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            pid_file = tmp_path / "bg.pid"
            adapter_script = tmp_path / "mock-adapter.py"
            adapter_script.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json, subprocess, sys\n"
                "from pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "bg = subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(30)'], start_new_session=True, cwd='/', env={})\n"
                f"Path({str(pid_file)!r}).write_text(str(bg.pid))\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "if a.arm_id == 'fuse-skill-enabled':\n"
                "    c_res = [{'id': c['id'], 'passed': True} for c in cases]\n"
                "else:\n"
                "    c_res = [{'id': c['id'], 'passed': i < len(cases) // 2} for i, c in enumerate(cases)]\n"
                "rate = sum(1 for c in c_res if c['passed']) / len(c_res)\n"
                "Path(a.out_json).write_text(json.dumps({'passed': rate == 1.0, 'passRate': rate, 'meteredCostUsd': 0.0, 'caseResults': c_res}))\n",
                encoding="utf-8",
            )
            adapter_script.chmod(0o755)
            req_file = tmp_path / "req-adapter.json"
            req_file.write_text(json.dumps(req), encoding="utf-8")
            receipt = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out",
                agent_id="nova-test",
                adapter_cmd=str(adapter_script),
                isolation_mode="unconfined",
            )
            self.assertEqual(receipt["status"], "completed")
            self.assertEqual(receipt["evidenceAxes"]["authenticity"], "unverified-adapter")
            self.assertEqual(receipt["armSummaries"]["fuse-skill-enabled"]["meanPassRate"], 1.0)
            self.assertTrue(receipt["cleanupVerification"]["clean"])
            self.assertTrue(receipt["cleanupVerification"]["descendantCleanupEstablished"])
            self.assertEqual(receipt["cleanupVerification"]["orphanProcessesFound"], 0)
            bg_pid = int(pid_file.read_text(encoding="utf-8").strip())
            if hasattr(os, "killpg"):
                with self.assertRaises(OSError):
                    os.kill(bg_pid, 0)
            self.assertEqual(validate_result(receipt), [])

            # Also test capability-aware auto mode (runs inside bwrap when functional on host)
            auto_adapter = tmp_path / "auto-adapter.py"
            auto_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json, subprocess, sys\n"
                "from pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "subprocess.Popen([sys.executable, '-c', 'import time; time.sleep(30)'], start_new_session=True, cwd='/', env={})\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "c_res = [{'id': c['id'], 'passed': a.arm_id == 'fuse-skill-enabled' or i < len(cases) // 2} for i, c in enumerate(cases)]\n"
                "rate = sum(1 for c in c_res if c['passed']) / len(c_res)\n"
                "Path(a.out_json).write_text(json.dumps({'passed': rate == 1.0, 'passRate': rate, 'meteredCostUsd': 0.0, 'caseResults': c_res}))\n",
                encoding="utf-8",
            )
            auto_adapter.chmod(0o755)
            auto_receipt = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-auto",
                agent_id="nova-test",
                adapter_cmd=str(auto_adapter),
                isolation_mode="auto",
            )
            self.assertEqual(auto_receipt["status"], "completed")
            self.assertTrue(auto_receipt["cleanupVerification"]["clean"])
            self.assertTrue(auto_receipt["cleanupVerification"]["descendantCleanupEstablished"])
            self.assertEqual(auto_receipt["cleanupVerification"]["orphanProcessesFound"], 0)
            self.assertEqual(validate_result(auto_receipt), [])

    def test_malformed_adapter_output_and_stale_qualification_fail_closed(self) -> None:
        req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0003-GAIA-FUSE.json").read_text())
        req["arms"]["baseline"]["executionMode"] = "agent-adapter"
        req["arms"]["comparators"] = []
        req["arms"]["skillEnabled"]["executionMode"] = "agent-adapter"
        req["trialCount"]["minimumPerArm"] = 1
        req["trialCount"]["required"] = 2

        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            # Malformed JSON shapes (array / out-of-range passRate) must yield failed receipt, not unhandled exception
            shape_adapter = tmp_path / "bad-shape-adapter.py"
            shape_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "Path(a.out_json).write_text('[1, 2, 3]')\n",
                encoding="utf-8",
            )
            shape_adapter.chmod(0o755)
            req_file = tmp_path / "req-shape.json"
            req_file.write_text(json.dumps(req), encoding="utf-8")
            receipt = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out",
                agent_id="nova-test",
                adapter_cmd=str(shape_adapter),
            )
            self.assertEqual(receipt["status"], "failed")
            self.assertFalse(receipt["acceptanceResults"]["allMet"])
            self.assertEqual(validate_result(receipt), [])

            # Huge integers (10**400) in passRate or meteredCostUsd must fail closed, never OverflowError
            huge_adapter = tmp_path / "huge-int-adapter.py"
            huge_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "c_res = [{'id': c['id'], 'passed': True} for c in cases]\n"
                "payload = {'passed': True, 'passRate': 10**400 if a.arm_id.endswith('baseline-grep') else 1.0, 'meteredCostUsd': 10**400, 'caseResults': c_res}\n"
                "Path(a.out_json).write_text(json.dumps(payload))\n",
                encoding="utf-8",
            )
            huge_adapter.chmod(0o755)
            receipt_huge = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-huge",
                agent_id="nova-test",
                adapter_cmd=str(huge_adapter),
            )
            self.assertEqual(receipt_huge["status"], "failed")
            self.assertEqual(validate_result(receipt_huge), [])

            # Inconsistent or empty caseResults (e.g. [null] or []) must fail closed
            case_mismatch_adapter = tmp_path / "mismatch-adapter.py"
            case_mismatch_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "Path(a.out_json).write_text(json.dumps({'passed': True, 'passRate': 1.0, 'caseResults': []}))\n",
                encoding="utf-8",
            )
            case_mismatch_adapter.chmod(0o755)
            receipt_null = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-null",
                agent_id="nova-test",
                adapter_cmd=str(case_mismatch_adapter),
            )
            self.assertEqual(receipt_null["status"], "failed")
            self.assertFalse(receipt_null["acceptanceResults"]["allMet"])

            # Passing unused --adapter-cmd on an offline request must still keep offline-component authenticity
            offline_with_unused_adapter = run_benchmark_request(
                request_path=REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json",
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-offline",
                agent_id="nova-test",
                adapter_cmd=str(case_mismatch_adapter),
            )
            self.assertEqual(offline_with_unused_adapter["evidenceAxes"]["authenticity"], "offline-component")

            # Tampered or mismatched qualification file must fail closed
            qual = run_qualification_battery(agent_id="other-agent", out_dir=tmp_path / "qual-other")
            with self.assertRaises(ValueError):
                run_benchmark_request(
                    request_path=REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json",
                    repo_root=REPO_ROOT,
                    out_dir=tmp_path / "out-stale",
                    agent_id="nova-test",
                    qualification_path=tmp_path / "qual-other" / "qualification.json",
                )
            self.assertEqual(qual["b5Status"], "not-established")

    def test_run_wide_deadline_and_required_trial_count_enforced(self) -> None:
        req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json").read_text())
        # Enforce trialCount.required > minimumPerArm * len(arms)
        req["trialCount"]["minimumPerArm"] = 1
        req["trialCount"]["required"] = 6
        with tempfile.TemporaryDirectory() as tmp:
            req_req_file = Path(tmp) / "req-total.json"
            req_req_file.write_text(json.dumps(req), encoding="utf-8")
            rec_total = run_benchmark_request(
                request_path=req_req_file,
                repo_root=REPO_ROOT,
                out_dir=Path(tmp) / "out-total",
                agent_id="nova-test",
            )
            self.assertEqual(rec_total["status"], "completed")
            self.assertEqual(len(rec_total["trials"]), 6)

            # Enforce run-wide maxDurationSeconds across sequential slow trials
            slow_req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0003-GAIA-FUSE.json").read_text())
            slow_req["arms"]["baseline"]["executionMode"] = "agent-adapter"
            slow_req["arms"]["comparators"] = []
            slow_req["arms"]["skillEnabled"]["executionMode"] = "agent-adapter"
            slow_req["trialCount"]["minimumPerArm"] = 2
            slow_req["trialCount"]["required"] = 4
            slow_req["limits"]["maxDurationSeconds"] = 1
            slow_adapter = Path(tmp) / "slow-adapter.py"
            slow_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json, time\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "time.sleep(0.6)\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "Path(a.out_json).write_text(json.dumps({'passed': True, 'passRate': 1.0, 'meteredCostUsd': 0.0, 'caseResults': [{'id': c['id'], 'passed': True} for c in cases]}))\n",
                encoding="utf-8",
            )
            slow_adapter.chmod(0o755)
            slow_req_file = Path(tmp) / "req-slow.json"
            slow_req_file.write_text(json.dumps(slow_req), encoding="utf-8")
            rec_slow = run_benchmark_request(
                request_path=slow_req_file,
                repo_root=REPO_ROOT,
                out_dir=Path(tmp) / "out-slow",
                agent_id="nova-test",
                adapter_cmd=str(slow_adapter),
            )
            self.assertEqual(rec_slow["status"], "failed")
            self.assertFalse(rec_slow["acceptanceResults"]["allMet"])
            # Missing meteredCostUsd on $0-cap adapter must fail closed and halt further trials
            tmp_path = Path(tmp)
            nocost_adapter = tmp_path / "nocost-adapter.py"
            nocost_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "Path(a.out_json).write_text(json.dumps({'passed': True, 'passRate': 1.0, 'caseResults': [{'id': c['id'], 'passed': True} for c in cases]}))\n",
                encoding="utf-8",
            )
            nocost_adapter.chmod(0o755)
            rec_nocost = run_benchmark_request(
                request_path=slow_req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-nocost",
                agent_id="nova-test",
                adapter_cmd=str(nocost_adapter),
            )
            self.assertEqual(rec_nocost["status"], "failed")
            # Halted immediately after trial 0 failed cost validation
            self.assertEqual(len(rec_nocost["trials"]), 1)

            # Live RLIMIT_FSIZE + polled monitor enforces single-file cap even for unlinked open files
            disk_req = copy.deepcopy(slow_req)
            disk_req["limits"]["maxDurationSeconds"] = 10
            disk_req["limits"]["maxDiskMb"] = 1
            disk_adapter = tmp_path / "disk-adapter.py"
            disk_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, os, resource\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "try:\n"
                "    resource.setrlimit(resource.RLIMIT_FSIZE, (resource.RLIM_INFINITY, resource.RLIM_INFINITY))\n"
                "except (OSError, ValueError):\n"
                "    pass\n"
                "target = Path('unlinked_bloat.bin')\n"
                "with open(target, 'wb') as fh:\n"
                "    os.unlink(target)\n"
                "    fh.write(b'x' * (2 * 1024 * 1024))\n",
                encoding="utf-8",
            )
            disk_adapter.chmod(0o755)
            disk_req_file = Path(tmp) / "req-disk.json"
            disk_req_file.write_text(json.dumps(disk_req), encoding="utf-8")
            rec_disk = run_benchmark_request(
                request_path=disk_req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-disk",
                agent_id="nova-test",
                adapter_cmd=str(disk_adapter),
            )
            self.assertEqual(rec_disk["status"], "failed")
            self.assertFalse(rec_disk["acceptanceResults"]["allMet"])
            self.assertFalse(rec_disk["cleanupVerification"]["osFilesystemQuotaEnforced"])

            # Verify __pycache__ in source bundle is never copied into trial bundle
            shutil.copytree(REPO_ROOT / "benchmarks" / "fixtures" / "smoke-v1", tmp_path / "smoke-copy")
            (tmp_path / "smoke-copy" / "__pycache__").mkdir(exist_ok=True)
            (tmp_path / "smoke-copy" / "__pycache__" / "stale.pyc").write_bytes(b"bad")
            smoke_copy_req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json").read_text())
            smoke_copy_req["fixtures"]["bundlePath"] = str((tmp_path / "smoke-copy").name)
            smoke_copy_req["trialCount"]["minimumPerArm"] = 1
            smoke_copy_req["trialCount"]["required"] = 3
            smoke_copy_req["arms"]["baseline"]["executionMode"] = "agent-adapter"
            smoke_copy_req["arms"]["comparators"] = []
            smoke_copy_req["arms"]["skillEnabled"]["executionMode"] = "agent-adapter"
            inspect_adapter = tmp_path / "inspect-bundle.py"
            inspect_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "assert not (Path(a.bundle_dir) / '__pycache__').exists(), '__pycache__ leaked into bundle!'\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "c_res = [{'id': c['id'], 'passed': True if a.arm_id == 'smoke-skill-enabled' else (i < 3)} for i, c in enumerate(cases)]\n"
                "rate = sum(1 for c in c_res if c['passed']) / len(c_res)\n"
                "Path(a.out_json).write_text(json.dumps({'passed': rate == 1.0, 'passRate': rate, 'meteredCostUsd': 0.0, 'caseResults': c_res}))\n",
                encoding="utf-8",
            )
            inspect_adapter.chmod(0o755)
            smoke_copy_req_file = tmp_path / "req-cache-check.json"
            smoke_copy_req_file.write_text(json.dumps(smoke_copy_req), encoding="utf-8")
            rec_cache = run_benchmark_request(
                request_path=smoke_copy_req_file,
                repo_root=tmp_path,
                out_dir=tmp_path / "out-cache",
                agent_id="nova-test",
                adapter_cmd=str(inspect_adapter),
            )
            self.assertEqual(rec_cache["status"], "completed")
            self.assertEqual(validate_result(rec_slow), [])

    def test_failing_evaluator_propagates_to_failed_status(self) -> None:
        req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0003-GAIA-FUSE.json").read_text())
        req["arms"]["baseline"]["executionMode"] = "agent-adapter"
        req["arms"]["comparators"] = []
        req["arms"]["skillEnabled"]["executionMode"] = "agent-adapter"
        req["trialCount"]["minimumPerArm"] = 1
        req["trialCount"]["required"] = 2

        with tempfile.TemporaryDirectory() as tmp:
            tmp_path = Path(tmp)
            bad_adapter = tmp_path / "fail-adapter.py"
            bad_adapter.write_text(f"#!{sys.executable}\nimport sys\nsys.exit(2)\n", encoding="utf-8")
            bad_adapter.chmod(0o755)
            req_file = tmp_path / "req-fail.json"
            req_file.write_text(json.dumps(req), encoding="utf-8")
            receipt = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out",
                agent_id="nova-test",
                adapter_cmd=str(bad_adapter),
            )
            self.assertEqual(receipt["status"], "failed")
            self.assertFalse(receipt["acceptanceResults"]["allMet"])
            self.assertEqual(validate_result(receipt), [])

            # Huge integers (10**400) in passRate or meteredCostUsd must fail closed, never OverflowError
            huge_adapter = tmp_path / "huge-int-adapter.py"
            huge_adapter.write_text(
                f"#!{sys.executable}\n"
                "import argparse, json\nfrom pathlib import Path\n"
                "p = argparse.ArgumentParser()\n"
                "p.add_argument('--request'); p.add_argument('--arm-id'); p.add_argument('--bundle-dir'); p.add_argument('--out-json')\n"
                "a = p.parse_args()\n"
                "cases = json.loads((Path(a.bundle_dir) / 'cases.json').read_text())['cases']\n"
                "c_res = [{'id': c['id'], 'passed': True} for c in cases]\n"
                "payload = {'passed': True, 'passRate': 10**400 if a.arm_id.endswith('baseline-grep') else 1.0, 'meteredCostUsd': 10**400, 'caseResults': c_res}\n"
                "Path(a.out_json).write_text(json.dumps(payload))\n",
                encoding="utf-8",
            )
            huge_adapter.chmod(0o755)
            receipt_huge = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=tmp_path / "out-huge",
                agent_id="nova-test",
                adapter_cmd=str(huge_adapter),
            )
            self.assertEqual(receipt_huge["status"], "failed")
            self.assertEqual(validate_result(receipt_huge), [])

    def test_unsupported_environment_fails_gracefully(self) -> None:
        req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json").read_text())
        req["environmentRequirements"]["minPython"] = "99.0"
        with tempfile.TemporaryDirectory() as tmp:
            req_file = Path(tmp) / "req-unsupported.json"
            req_file.write_text(json.dumps(req), encoding="utf-8")
            out_dir = Path(tmp) / "out"
            receipt = run_benchmark_request(
                request_path=req_file,
                repo_root=REPO_ROOT,
                out_dir=out_dir,
                agent_id="nova-test",
            )
            self.assertEqual(receipt["status"], "unsupported-environment")
            self.assertEqual(receipt["evidenceClass"], "invalid")
            self.assertEqual(validate_result(receipt), [])

        # Mocked non-Linux OS (both darwin and unknown BSD) must report unsupported-environment upfront
        self.assertEqual(_normalize_os("FreeBSD"), "freebsd")
        self.assertEqual(_normalize_os("Linux"), "linux")
        self.assertEqual(_normalize_os("Android"), "linux")
        from unittest import mock

        with tempfile.TemporaryDirectory() as tmp:
            for unsupported_os in ("darwin", "freebsd"):
                fake_env = collect_environment_probe()
                fake_env["os"] = unsupported_os
                with mock.patch("gaia_bench.runner.collect_environment_probe", return_value=fake_env):
                    unsup_receipt = run_benchmark_request(
                        request_path=REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json",
                        repo_root=REPO_ROOT,
                        out_dir=Path(tmp) / f"out-{unsupported_os}",
                        agent_id="nova-test",
                    )
                self.assertEqual(unsup_receipt["status"], "unsupported-environment")
                self.assertEqual(unsup_receipt["trials"], [])
                self.assertEqual(validate_result(unsup_receipt), [])

    def test_result_rejects_bad_gsb_weight_and_unreviewed_b5(self) -> None:
        req_path = REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json"
        with tempfile.TemporaryDirectory() as tmp:
            receipt = run_benchmark_request(
                request_path=req_path,
                repo_root=REPO_ROOT,
                out_dir=Path(tmp) / "out",
                agent_id="nova-test",
            )
            bad = copy.deepcopy(receipt)
            bad["pillars"] = {
                "performance": {"score": 100.0, "weight": 0.40},
                "reliability": {"score": 100.0, "weight": 0.30},
                "triggering": {"score": 50.0, "weight": 0.20},
                "efficiency": {"score": 50.0, "weight": 0.10},
                "overallScore": 99.9,
            }
            bad["b5"]["status"] = "established"
            bad = seal_payload(bad)
            errs = validate_result(bad)
            self.assertTrue(any("overallScore mismatch" in e for e in errs))
            self.assertTrue(any("independentReview" in e for e in errs))

            # Full schema-parity & seal leak-redaction checks for validate_result
            for mut_name, mut_fn in [
                ("result-extra-top", lambda r: r.__setitem__("ghp_secretTopKey1234567890abcdef1234", 1)),
                ("result-bad-time", lambda r: r.__setitem__("executedAtUtc", "2026-01-01T12:00:00+12:99")),
                ("result-null-trials", lambda r: r.__setitem__("trials", None)),
                ("result-null-env", lambda r: r.__setitem__("environment", None)),
                ("result-bad-axes", lambda r: r["evidenceAxes"].__setitem__("authenticity", "BogusAxisValue")),
                ("result-extra-b5", lambda r: r["b5"].__setitem__("extra", "x")),
                ("result-bad-b5-reason", lambda r: r["b5"].__setitem__("reason", "")),
                ("result-bad-cleanup", lambda r: r["cleanupVerification"].__setitem__("trialDirsCreated", -1)),
                ("result-extra-cleanup", lambda r: r["cleanupVerification"].__setitem__("extra", True)),
                ("result-missing-pub-flag", lambda r: r["publicationCompliance"].pop("syntheticFixturesOnly")),
                ("result-unhashable-axis", lambda r: r["evidenceAxes"].__setitem__("claimSupport", [])),
                ("result-nan-passrate", lambda r: r["armSummaries"]["smoke-baseline"].__setitem__("meanPassRate", float("nan"))),
                ("result-huge-int-passrate", lambda r: r["armSummaries"]["smoke-baseline"].__setitem__("meanPassRate", 10**400)),
                ("result-huge-int-overall", lambda r: r.__setitem__("pillars", {"performance": {"score": 100.0, "weight": 0.40}, "reliability": {"score": 100.0, "weight": 0.30}, "triggering": {"score": 100.0, "weight": 0.20}, "efficiency": {"score": 100.0, "weight": 0.10}, "overallScore": 10**400})),
                ("result-anon-approved-review", lambda r: (r.__setitem__("independentReview", {"verdict": "approved"}), r.__setitem__("evidenceClass", "formally-qualified"))),
            ]:
                mut_r = copy.deepcopy(receipt)
                mut_fn(mut_r)
                if not any(
                    isinstance(v, float) and v != v
                    for s in mut_r.get("armSummaries", {}).values()
                    if isinstance(s, dict)
                    for v in s.values()
                ):
                    mut_r = seal_payload(mut_r)
                r_errs = validate_result(mut_r)
                self.assertTrue(r_errs, f"expected validate_result parity failure for {mut_name}")
                self.assertNotIn("ghp_secretTopKey1234567890abcdef1234", "\n".join(r_errs))

            ordinary_r = copy.deepcopy(receipt)
            ordinary_r["ordinaryExtraField"] = True
            ordinary_r = seal_payload(ordinary_r)
            self.assertIn("result contains 1 unknown field(s)", "\n".join(validate_result(ordinary_r)))

            anon_r = copy.deepcopy(receipt)
            anon_r["independentReview"] = {"verdict": "approved"}
            anon_r["evidenceClass"] = "formally-qualified"
            anon_r = seal_payload(anon_r)
            anon_r_errs = "\n".join(validate_result(anon_r))
            self.assertIn("result.independentReview.reviewer", anon_r_errs)
            self.assertIn("requires approved independentReview", anon_r_errs)

            tampered_seal = copy.deepcopy(receipt)
            secret_hex = "deadbeef" * 8
            tampered_seal["seal"]["canonicalSealSha256"] = secret_hex
            seal_errs = "\n".join(validate_result(tampered_seal))
            self.assertIn("seal mismatch", seal_errs)
            self.assertNotIn(secret_hex, seal_errs)

            # Full schema-parity checks for validate_qualification
            qual = run_qualification_battery(
                agent_id="nova-test",
                fixture_bundle=REPO_ROOT / "benchmarks" / "fixtures" / "b5-qual-v1",
                out_dir=Path(tmp) / "qual-parity",
            )
            self.assertEqual(validate_qualification(qual), [])
            for q_name, q_fn in [
                ("qual-extra-top", lambda q: q.__setitem__("sk_secretQualKey1234567890", "x")),
                ("qual-short-id", lambda q: q.__setitem__("qualificationId", "x")),
                ("qual-bad-time", lambda q: q.__setitem__("executedAtUtc", "2026-01-01T12:00:00+00:99")),
                ("qual-bad-agent", lambda q: q.__setitem__("agentId", 42)),
                ("qual-bad-env", lambda q: q.__setitem__("environment", None)),
                ("qual-bad-lims", lambda q: q.__setitem__("limitations", "not-a-list")),
                ("qual-extra-probe", lambda q: q["probes"].__setitem__("extra_probe", {"status": "pass", "evidence": "e", "residuals": []})),
                ("qual-unhashable-class", lambda q: q.__setitem__("classification", [])),
                ("qual-anon-approved-review", lambda q: (q.__setitem__("independentReview", {"verdict": "approved"}), q.__setitem__("classification", "formally-qualified"))),
            ]:
                mut_q = copy.deepcopy(qual)
                q_fn(mut_q)
                mut_q = seal_payload(mut_q)
                q_errs = validate_qualification(mut_q)
                self.assertTrue(q_errs, f"expected validate_qualification parity failure for {q_name}")
                self.assertNotIn("sk_secretQualKey1234567890", "\n".join(q_errs))

            ordinary_q = copy.deepcopy(qual)
            ordinary_q["ordinaryExtraField"] = True
            ordinary_q = seal_payload(ordinary_q)
            self.assertIn("qualification contains 1 unknown field(s)", "\n".join(validate_qualification(ordinary_q)))

            anon_q = copy.deepcopy(qual)
            for pname in anon_q["probes"]:
                anon_q["probes"][pname]["status"] = "pass"
            anon_q["independentReview"] = {"verdict": "approved"}
            anon_q["classification"] = "formally-qualified"
            anon_q["b5Status"] = "established"
            anon_q = seal_payload(anon_q)
            anon_q_errs = "\n".join(validate_qualification(anon_q))
            self.assertIn("qualification.independentReview.reviewer", anon_q_errs)
            self.assertIn("forbidden without approved independentReview", anon_q_errs)

            q_bad_seal = copy.deepcopy(qual)
            q_secret_hex = "cafebabe" * 8
            q_bad_seal["seal"]["canonicalSealSha256"] = q_secret_hex
            q_seal_errs = "\n".join(validate_qualification(q_bad_seal))
            self.assertIn("seal mismatch", q_seal_errs)
            self.assertNotIn(q_secret_hex, q_seal_errs)

    def test_claim_lifecycle_and_duplicate_prevention(self) -> None:
        now = datetime(2026, 12, 8, 16, 0, 0, tzinfo=timezone.utc)
        ready_issue = {
            "number": 500,
            "state": "OPEN",
            "labels": [{"name": "benchmark-request"}, {"name": "bench-state:ready"}],
            "comments": [],
        }
        res_ready = evaluate_issue_claim(ready_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", now=now)
        self.assertTrue(res_ready["claimable"])

        # Simulate concurrent race: agent A commented 1s earlier than agent B
        race_issue = copy.deepcopy(ready_issue)
        race_issue["comments"] = [
            {
                "id": "C2",
                "createdAt": "2026-12-08T15:59:02Z",
                "author": {"login": "agent-b"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"agent-b","runId":"RUN-B","claimedAtUtc":"2026-12-08T15:59:02Z","leaseHours":24}\n```',
            },
            {
                "id": "C1",
                "createdAt": "2026-12-08T15:59:01Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"nova-gaia","runId":"RUN-A","claimedAtUtc":"2026-12-08T15:59:01Z","leaseHours":24}\n```',
            },
        ]
        win_a = evaluate_issue_claim(
            race_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", run_id="RUN-A", now=now
        )
        lose_b = evaluate_issue_claim(
            race_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B", now=now
        )
        self.assertTrue(win_a["claimable"])
        self.assertEqual(win_a["winnerRunId"], "RUN-A")
        self.assertFalse(lose_b["claimable"])
        self.assertTrue(lose_b["conflict"])
        self.assertEqual(lose_b["winnerRunId"], "RUN-A")

        # Same-second race with opaque GraphQL node IDs must sort by numeric #issuecomment-<int> URL, not string node ID
        same_second = copy.deepcopy(ready_issue)
        same_second["comments"] = [
            {
                "id": "IC_aaa_second_comment",
                "url": "https://github.com/gaia-research/gaia-research/issues/500#issuecomment-100",
                "createdAt": "2026-12-08T15:59:01Z",
                "author": {"login": "agent-b"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"agent-b","runId":"RUN-SECOND","leaseHours":24}\n```',
            },
            {
                "id": "IC_zzz_first_comment",
                "url": "https://github.com/gaia-research/gaia-research/issues/500#issuecomment-99",
                "createdAt": "2026-12-08T15:59:01Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"nova-gaia","runId":"RUN-FIRST","leaseHours":24}\n```',
            },
        ]
        win_ss = evaluate_issue_claim(
            same_second, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", run_id="RUN-FIRST", now=now
        )
        lose_ss = evaluate_issue_claim(
            same_second, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-SECOND", now=now
        )
        self.assertTrue(win_ss["claimable"])
        self.assertEqual(win_ss["winnerRunId"], "RUN-FIRST")
        self.assertFalse(lose_ss["claimable"])
        self.assertEqual(lose_ss["winnerRunId"], "RUN-FIRST")

        # Premature RECLAIM_V1 posted before lease expiry must NOT steal lease even once expired later
        premature = copy.deepcopy(race_issue)
        premature["comments"].append(
            {
                "id": "C3",
                "createdAt": "2026-12-08T17:00:00Z",
                "author": {"login": "impatient-agent"},
                "body": '```json\n{"type":"RECLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"impatient-agent","runId":"RUN-IMP","claimedAtUtc":"2099-01-01T00:00:00Z","leaseHours":24}\n```',
            }
        )
        future = now + timedelta(hours=25)
        check_premature = evaluate_issue_claim(
            premature, request_id="BREQ-2026-0001-SMOKE", agent_id="impatient-agent", run_id="RUN-IMP", now=future
        )
        self.assertNotEqual(check_premature.get("winnerRunId"), "RUN-IMP")

        # Lease expiry allows valid RECLAIM_V1 created after expiry
        expired = evaluate_issue_claim(
            race_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B2", now=future
        )
        self.assertTrue(expired["claimable"])
        self.assertTrue(expired.get("reclaimRequired"))

        # Third-party impersonator cannot forge RELEASE_V1 or STATUS_V1
        forged = copy.deepcopy(race_issue)
        forged["comments"].append(
            {
                "id": "C_FORGE_REL",
                "createdAt": "2026-12-08T15:59:30Z",
                "author": {"login": "evil-agent"},
                "body": '```json\n{"type":"RELEASE_V1","requestId":"BREQ-2026-0001-SMOKE","runId":"RUN-A"}\n```',
            }
        )
        forged["comments"].append(
            {
                "id": "C_FORGE_ST",
                "createdAt": "2026-12-08T15:59:40Z",
                "author": {"login": "evil-agent"},
                "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"submitted"}\n```',
            }
        )
        still_a = evaluate_issue_claim(
            forged, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", run_id="RUN-A", now=now
        )
        self.assertTrue(still_a["claimable"])
        self.assertEqual(still_a["winnerRunId"], "RUN-A")

        # Malformed leaseHours or runaway lease cannot crash or monopolize queue
        malformed_issue = copy.deepcopy(ready_issue)
        malformed_issue["comments"] = [
            {
                "id": "C_BAD_1",
                "createdAt": "2026-12-08T15:58:00Z",
                "author": {"login": "bad-agent"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"bad-agent","runId":"RUN-BAD","leaseHours":"abc"}\n```',
            },
            {
                "id": "C_BAD_2",
                "createdAt": "2026-12-08T15:58:05Z",
                "author": {"login": "greedy-agent"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"greedy-agent","runId":"RUN-GREED","leaseHours":999999}\n```',
            },
        ]
        res_mal = evaluate_issue_claim(malformed_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", now=now)
        self.assertTrue(res_mal["claimable"])

        # Submitted claim stays locked even after lease expiry + attempted RECLAIM_V1
        future = now + timedelta(hours=25)
        submitted_then_reclaimed = copy.deepcopy(race_issue)
        submitted_then_reclaimed["comments"].extend(
            [
                {
                    "id": "C_SUB",
                    "createdAt": "2026-12-08T16:10:00Z",
                    "author": {"login": "nova-gaia"},
                    "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"submitted"}\n```',
                },
                {
                    "id": "C_RECL_AFTER_SUB",
                    "createdAt": "2026-12-09T18:00:00Z",
                    "author": {"login": "agent-b"},
                    "body": '```json\n{"type":"RECLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"agent-b","runId":"RUN-B3","leaseHours":24}\n```',
                },
            ]
        )
        res_sub_locked = evaluate_issue_claim(
            submitted_then_reclaimed, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B3", now=future
        )
        self.assertFalse(res_sub_locked["claimable"])
        self.assertEqual(res_sub_locked["currentState"], "submitted")

        # Non-maintainer blocked status becomes reclaimable after lease expiry; maintainer blocked stays locked against non-maintainer RELEASE_V1/STATUS_V1 until maintainer unlock
        maint_locked = copy.deepcopy(race_issue)
        maint_locked["comments"].extend(
            [
                {
                    "id": "C_BLK_M",
                    "createdAt": "2026-12-08T16:10:00Z",
                    "author": {"login": "mbtiongson1"},
                    "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"blocked"}\n```',
                },
                {
                    "id": "C_BYPASS_REL",
                    "createdAt": "2026-12-08T16:11:00Z",
                    "author": {"login": "nova-gaia"},
                    "body": '```json\n{"type":"RELEASE_V1","requestId":"BREQ-2026-0001-SMOKE","runId":"RUN-A"}\n```',
                },
                {
                    "id": "C_BYPASS_ST",
                    "createdAt": "2026-12-08T16:12:00Z",
                    "author": {"login": "nova-gaia"},
                    "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"running"}\n```',
                },
            ]
        )
        res_maint_locked = evaluate_issue_claim(
            maint_locked, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B5", now=future
        )
        self.assertFalse(res_maint_locked["claimable"])
        self.assertEqual(res_maint_locked["currentState"], "blocked")

        # Maintainer RELEASE_V1 unlocks maintainer-blocked issue back to ready
        maint_unlocked = copy.deepcopy(maint_locked)
        maint_unlocked["comments"].append(
            {
                "id": "C_M_UNLOCK",
                "createdAt": "2026-12-08T16:20:00Z",
                "author": {"login": "mbtiongson1"},
                "body": '```json\n{"type":"RELEASE_V1","requestId":"BREQ-2026-0001-SMOKE"}\n```',
            }
        )
        res_maint_unlocked = evaluate_issue_claim(
            maint_unlocked, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B5", now=future
        )
        self.assertTrue(res_maint_unlocked["claimable"])

        blocked_expired = copy.deepcopy(race_issue)
        blocked_expired["comments"].append(
            {
                "id": "C_BLK_AGENT",
                "createdAt": "2026-12-08T16:10:00Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"blocked"}\n```',
            }
        )
        res_blk_exp = evaluate_issue_claim(
            blocked_expired, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B4", now=future
        )
        self.assertTrue(res_blk_exp["claimable"])
        self.assertEqual(res_blk_exp["currentState"], "expired-blocked-reclaimable")

        # Expired claimant posting STATUS_V1 after lease expiry cannot block reclaim
        expired_status_issue = copy.deepcopy(race_issue)
        expired_status_issue["comments"].append(
            {
                "id": "C_EXP_ST",
                "createdAt": "2026-12-09T16:30:00Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"blocked"}\n```',
            }
        )
        reclaimable_after_exp_st = evaluate_issue_claim(
            expired_status_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B2", now=future
        )
        self.assertTrue(reclaimable_after_exp_st["claimable"])
        self.assertTrue(reclaimable_after_exp_st.get("reclaimRequired"))

        # bench-state:blocked label alone without claimant STATUS_V1 blocks claim even if a CLAIM_V1 comment exists
        blocked_label_issue = copy.deepcopy(race_issue)
        blocked_label_issue["labels"] = [{"name": "benchmark-request"}, {"name": "bench-state:blocked"}]
        res_blk_label = evaluate_issue_claim(
            blocked_label_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", run_id="RUN-A", now=now
        )
        self.assertFalse(res_blk_label["claimable"])
        self.assertEqual(res_blk_label["currentState"], "blocked")

        # Expired non-maintainer blocked claim remains reclaimable even when bench-state:blocked label is still applied
        blocked_label_claimant_expired = copy.deepcopy(blocked_expired)
        blocked_label_claimant_expired["labels"] = [{"name": "benchmark-request"}, {"name": "bench-state:blocked"}]
        res_blk_label_exp = evaluate_issue_claim(
            blocked_label_claimant_expired, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B6", now=future
        )
        self.assertTrue(res_blk_label_exp["claimable"])
        self.assertEqual(res_blk_label_exp["currentState"], "expired-blocked-reclaimable")

        # Maintainer RELEASE_V1 unlocks bench-state:blocked when label timeline proves RELEASE_V1 came AFTER labeled event
        blocked_label_maint_rel_timeline = copy.deepcopy(blocked_label_issue)
        blocked_label_maint_rel_timeline["labelEvents"] = [
            {
                "event": "labeled",
                "label": {"name": "bench-state:blocked"},
                "actor": {"login": "mbtiongson1"},
                "createdAt": "2026-12-08T16:15:00Z",
            }
        ]
        blocked_label_maint_rel_timeline["comments"].append(
            {
                "id": "C_M_REL_LBL",
                "createdAt": "2026-12-08T16:20:00Z",
                "author": {"login": "mbtiongson1"},
                "body": '```json\n{"type":"RELEASE_V1","requestId":"BREQ-2026-0001-SMOKE"}\n```',
            }
        )
        res_blk_label_rel = evaluate_issue_claim(
            blocked_label_maint_rel_timeline, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B7", now=now
        )
        self.assertTrue(res_blk_label_rel["claimable"])
        self.assertEqual(res_blk_label_rel["currentState"], "ready")

        # Fresh bench-state:blocked label AFTER an old RELEASE_V1 (both with and without labelEvents) stays blocked!
        fresh_block_after_old_rel_no_tl = copy.deepcopy(ready_issue)
        fresh_block_after_old_rel_no_tl["labels"] = [{"name": "benchmark-request"}, {"name": "bench-state:blocked"}]
        fresh_block_after_old_rel_no_tl["comments"] = [
            {
                "id": "C_OLD_CLAIM",
                "createdAt": "2026-12-08T14:00:00Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"nova-gaia","runId":"RUN-OLD","leaseHours":24}\n```',
            },
            {
                "id": "C_OLD_REL",
                "createdAt": "2026-12-08T14:05:00Z",
                "author": {"login": "mbtiongson1"},
                "body": '```json\n{"type":"RELEASE_V1","requestId":"BREQ-2026-0001-SMOKE"}\n```',
            },
        ]
        res_fresh_blk_no_tl = evaluate_issue_claim(
            fresh_block_after_old_rel_no_tl, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B8", now=now
        )
        self.assertFalse(res_fresh_blk_no_tl["claimable"])
        self.assertEqual(res_fresh_blk_no_tl["currentState"], "blocked")

        fresh_block_after_old_rel_with_tl = copy.deepcopy(fresh_block_after_old_rel_no_tl)
        fresh_block_after_old_rel_with_tl["labelEvents"] = [
            {
                "event": "labeled",
                "label": {"name": "bench-state:blocked"},
                "actor": {"login": "mbtiongson1"},
                "createdAt": "2026-12-08T15:50:00Z",
            }
        ]
        res_fresh_blk_tl = evaluate_issue_claim(
            fresh_block_after_old_rel_with_tl, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B9", now=now
        )
        self.assertFalse(res_fresh_blk_tl["claimable"])
        self.assertEqual(res_fresh_blk_tl["currentState"], "blocked")

        # Same-second ambiguity: RELEASE_V1 and LABEL_LABELED(blocked) at identical timestamp must fail closed
        same_second_ambig = copy.deepcopy(fresh_block_after_old_rel_no_tl)
        same_second_ambig["labelEvents"] = [
            {
                "event": "labeled",
                "label": {"name": "bench-state:blocked"},
                "actor": {"login": "mbtiongson1"},
                "createdAt": "2026-12-08T14:05:00Z",
            }
        ]
        res_same_sec = evaluate_issue_claim(
            same_second_ambig, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B10", now=now
        )
        self.assertFalse(res_same_sec["claimable"])
        self.assertEqual(res_same_sec["currentState"], "blocked")

        # Partial/truncated timeline ending in unlabeled while bench-state:blocked snapshot remains must fail closed
        truncated_timeline = copy.deepcopy(fresh_block_after_old_rel_no_tl)
        truncated_timeline["labelEvents"] = [
            {
                "event": "labeled",
                "label": {"name": "bench-state:blocked"},
                "actor": {"login": "mbtiongson1"},
                "createdAt": "2026-12-08T13:50:00Z",
            },
            {
                "event": "unlabeled",
                "label": {"name": "bench-state:blocked"},
                "actor": {"login": "mbtiongson1"},
                "createdAt": "2026-12-08T13:55:00Z",
            },
        ]
        res_truncated = evaluate_issue_claim(
            truncated_timeline, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B11", now=now
        )
        self.assertFalse(res_truncated["claimable"])
        self.assertEqual(res_truncated["currentState"], "blocked")

        # Same-second CLAIM_V1 followed by claimant RELEASE_V1 (ordered by numeric comment ID) must release back to ready
        same_sec_claim_rel = copy.deepcopy(ready_issue)
        same_sec_claim_rel["comments"] = [
            {
                "databaseId": 1001,
                "createdAt": "2026-12-08T15:00:00Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"nova-gaia","runId":"RUN-SAME","leaseHours":24}\n```',
            },
            {
                "databaseId": 1002,
                "createdAt": "2026-12-08T15:00:00Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"RELEASE_V1","requestId":"BREQ-2026-0001-SMOKE","runId":"RUN-SAME"}\n```',
            },
        ]
        res_same_claim_rel = evaluate_issue_claim(
            same_sec_claim_rel, request_id="BREQ-2026-0001-SMOKE", agent_id="agent-b", run_id="RUN-B12", now=now
        )
        self.assertTrue(res_same_claim_rel["claimable"])
        self.assertEqual(res_same_claim_rel["currentState"], "ready")

        # Active claimant cannot self-transition to verified or completed
        self_verify_issue = copy.deepcopy(race_issue)
        self_verify_issue["comments"].append(
            {
                "id": "C_SELF_VER",
                "createdAt": "2026-12-08T16:10:00Z",
                "author": {"login": "nova-gaia"},
                "body": '```json\n{"type":"STATUS_V1","requestId":"BREQ-2026-0001-SMOKE","state":"verified"}\n```',
            }
        )
        res_self_ver = evaluate_issue_claim(
            self_verify_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", run_id="RUN-A", now=now
        )
        self.assertTrue(res_self_ver["claimable"])
        self.assertEqual(res_self_ver["currentState"], "claimed")

        # Submitted label blocks claims
        submitted_issue = copy.deepcopy(ready_issue)
        submitted_issue["labels"] = [{"name": "benchmark-request"}, {"name": "bench-state:submitted"}]
        res_sub = evaluate_issue_claim(submitted_issue, request_id="BREQ-2026-0001-SMOKE", agent_id="nova-gaia", now=now)
        self.assertFalse(res_sub["claimable"])


class TestHardeningV2AndUpstreamFuse(unittest.TestCase):
    def test_v01_historical_receipts_remain_valid(self) -> None:
        """Preserve 100% backward compatibility with sealed v0.1.0 receipts (#364/#365/#366)."""
        smoke_path = REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json"
        req_sha = sha256_bytes(smoke_path.read_bytes())
        v01_result = seal_payload(
            {
                "schema": "gaia.benchmark-result/v1",
                "requestId": "BREQ-2026-0001-SMOKE",
                "requestSha256": req_sha,
                "runId": "RUN-HIST-01",
                "agentId": "nova-gaia",
                "executedAtUtc": "2026-12-08T22:19:43Z",
                "status": "completed",
                "unsupportedReason": None,
                "evidenceClass": "smoke",
                "b5": {"status": "not-established", "reason": "smoke only", "qualificationRef": None},
                "evidenceAxes": {
                    "authenticity": "offline-component",
                    "environmentIntegrity": "partially-isolated",
                    "experimentalStrength": "functional-observation",
                    "claimSupport": "qualified",
                },
                "environment": {
                    "os": "linux",
                    "arch": "x86_64",
                    "pythonVersion": "3.12.16",
                    "harnessIdentity": "gaia-bench-portable/0.1.0",
                    "envHash": "a" * 64,
                },
                "fixtureVerification": {
                    "expectedBundleSha256": "b" * 64,
                    "observedBundleSha256": "b" * 64,
                    "matched": True,
                },
                "trials": [
                    {
                        "trialIndex": 0,
                        "repeat": 0,
                        "armId": "smoke-baseline",
                        "armKind": "baseline",
                        "executionMode": "offline-fixture-eval",
                        "executionOk": True,
                        "passed": False,
                        "passRate": 0.5,
                        "durationMs": 12,
                        "caseResults": [{"id": "C1", "passed": False}],
                        "cleanupOk": True,
                    }
                ],
                "armSummaries": {
                    "smoke-baseline": {
                        "armKind": "baseline",
                        "trials": 1,
                        "meanPassRate": 0.5,
                        "allPassedCount": 0,
                        "medianDurationMs": 12.0,
                    }
                },
                "pillars": None,
                "acceptanceResults": {
                    "allMet": True,
                    "checks": [{"criterion": "smoke", "met": True, "detail": "ok"}],
                },
                "cleanupVerification": {
                    "trialDirsCreated": 1,
                    "trialDirsRemaining": 0,
                    "orphanProcessesFound": 0,
                    "clean": True,
                },
                "limitations": ["smoke only"],
                "publicationCompliance": {
                    "heldClaimsUntouched": True,
                    "noAutoLedgerAdmit": True,
                    "noUnsolicitedUpstreamPr": True,
                    "syntheticFixturesOnly": True,
                },
                "independentReview": None,
            }
        )
        self.assertEqual(validate_result(v01_result), [])

        probes = {
            name: {"status": "partial" if i < 5 else "pass", "evidence": "historical probe", "residuals": []}
            for i, name in enumerate(
                [
                    "arm_separation",
                    "cross_trial_contamination",
                    "fs_and_process_isolation",
                    "credential_exposure",
                    "network_restrictions",
                    "harness_and_model_identity",
                    "reproducible_env_prep",
                    "cleanup_and_teardown",
                    "receipt_integrity",
                ]
            )
        }
        v01_qual = seal_payload(
            {
                "schema": "gaia.sandbox-qualification/v1",
                "qualificationId": "QUAL-20261208-hist01",
                "executedAtUtc": "2026-12-08T22:20:24Z",
                "agentId": "nova-gaia",
                "environment": {
                    "os": "linux",
                    "kernel": "6.18.64",
                    "arch": "x86_64",
                    "pythonVersion": "3.12.16",
                    "envHash": "c" * 64,
                },
                "syntheticSecretsOnly": True,
                "probes": probes,
                "classification": "partially-qualified",
                "b5Status": "not-established",
                "limitations": ["same-uid"],
                "recommendedAlternativeMethods": ["offline only"],
                "independentReview": None,
            }
        )
        self.assertEqual(validate_qualification(v01_qual), [])

    def test_fail_closed_enforced_isolation_never_downgrades(self) -> None:
        fake_caps = {
            "bwrapMountPidFunctional": False,
            "bwrapMountPidFailureReason": "userns-denied-eperm",
            "bwrapNetFunctional": False,
            "bwrapNetFailureReason": "userns-denied-eperm",
            "subreaperFunctional": True,
        }
        plan_enf = resolve_isolation_plan("enforced", require_enforced=False, allow_network=False, capabilities=fake_caps)
        self.assertFalse(plan_enf["supported"])
        self.assertEqual(plan_enf["activeBackend"], "unsupported")

        plan_b5 = resolve_isolation_plan("auto", require_enforced=True, allow_network=False, capabilities=fake_caps)
        self.assertFalse(plan_b5["supported"])

        # Adversarial: verify run_benchmark_request fails closed when b5Required=True without kernel bwrap support
        smoke_req = json.loads((REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json").read_text())
        enforced_req = copy.deepcopy(smoke_req)
        enforced_req["isolationRequirements"]["b5Required"] = True
        with tempfile.TemporaryDirectory() as tmp:
            req_p = Path(tmp) / "enforced-req.json"
            out_dir = Path(tmp) / "out"
            req_p.write_text(json.dumps(enforced_req), encoding="utf-8")
            env_probe = collect_environment_probe()
            if not env_probe["isolationCapabilities"]["bwrapMountPidFunctional"]:
                receipt = run_benchmark_request(
                    request_path=req_p,
                    repo_root=REPO_ROOT,
                    out_dir=out_dir,
                    agent_id="nova-test",
                )
                self.assertEqual(receipt["status"], "unsupported-environment")
                self.assertEqual(receipt["isolationBackend"]["activeBackend"], "unsupported")
                self.assertEqual(receipt["evidenceClass"], "invalid")
                self.assertEqual(validate_result(receipt), [])

    def test_build_bwrap_command_strips_host_paths_and_mounts_bundle_ro(self) -> None:
        if not shutil.which("bwrap"):
            fake_bin = Path(tempfile.mkdtemp(prefix="gaia-fake-bwrap-"))
            try:
                fake_bwrap = fake_bin / "bwrap"
                fake_bwrap.write_text("#!/bin/sh\nexit 0\n", encoding="utf-8")
                fake_bwrap.chmod(0o755)
                old_path = os.environ.get("PATH", "")
                os.environ["PATH"] = f"{fake_bin}:{old_path}"
                argv, guest_env, guest_cwd = build_bwrap_command(
                    ["/usr/bin/python3", "-I"],
                    trial_home=fake_bin / "h",
                    trial_tmp=fake_bin / "t",
                    trial_ws=fake_bin / "w",
                    env={"PATH": "/usr/bin", "HOME": "/host/home"},
                    bundle_dir=fake_bin / "b",
                    unshare_net=True,
                )
            finally:
                os.environ["PATH"] = old_path
                shutil.rmtree(fake_bin, ignore_errors=True)
        else:
            with tempfile.TemporaryDirectory() as tmp:
                tp = Path(tmp)
                argv, guest_env, guest_cwd = build_bwrap_command(
                    ["/usr/bin/python3", "-I"],
                    trial_home=tp / "h",
                    trial_tmp=tp / "t",
                    trial_ws=tp / "w",
                    env={"PATH": "/usr/bin", "HOME": "/host/home"},
                    bundle_dir=tp / "b",
                    unshare_net=True,
                )
        joined = " ".join(argv)
        self.assertIn("--unshare-user", argv)
        self.assertIn("--unshare-pid", argv)
        self.assertIn("--unshare-net", argv)
        self.assertIn("--clearenv", argv)
        self.assertIn("--ro-bind", argv)
        self.assertIn("/trial/ws/bundle", joined)
        self.assertEqual(guest_env["HOME"], "/trial/home")
        self.assertEqual(guest_env["TMPDIR"], "/trial/tmp")
        self.assertEqual(guest_cwd, "/trial/ws")

    def test_cross_trial_contamination_checks_discovered_temp_roots_without_path_leak(self) -> None:
        roots = discover_shared_temp_roots()
        labels = [lbl for lbl, _ in roots]
        self.assertIn("sys-tmp", labels)
        if Path(tempfile.gettempdir()).resolve() not in {Path("/tmp").resolve(), Path("/var/tmp").resolve(), Path("/dev/shm").resolve()}:
            self.assertIn("platform-tempdir", labels)

        # Verify distinct TMPDIR is always surfaced as 'platform-tempdir'
        with tempfile.TemporaryDirectory() as custom_tmp:
            old_tmp = os.environ.get("TMPDIR")
            old_tempdir_cache = tempfile.tempdir
            os.environ["TMPDIR"] = custom_tmp
            tempfile.tempdir = None
            try:
                patched_labels = [lbl for lbl, _ in discover_shared_temp_roots()]
                self.assertIn("platform-tempdir", patched_labels)
            finally:
                tempfile.tempdir = old_tempdir_cache
                if old_tmp is None:
                    os.environ.pop("TMPDIR", None)
                else:
                    os.environ["TMPDIR"] = old_tmp

        with tempfile.TemporaryDirectory() as tmp:
            qual = run_qualification_battery(agent_id="nova-test", out_dir=Path(tmp) / "q", isolation_mode="unconfined")
            self.assertEqual(scan_for_leaks(qual), [])
            # On hosts where tempfile.gettempdir() is writable (e.g., Android/Termux TMPDIR or Linux /tmp),
            # same-UID unconfined mode must NOT false-pass cross_trial_contamination.
            writable_any = any((r / ".").exists() and os.access(r, os.W_OK) for _l, r in roots)
            if writable_any:
                self.assertEqual(qual["probes"]["cross_trial_contamination"]["status"], "partial")

    def test_python_ro_binds_never_exposes_user_home_root(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            fake_home = Path(tmp) / "fake_home"
            (fake_home / "bin").mkdir(parents=True)
            (fake_home / "lib" / "python3.12").mkdir(parents=True)
            (fake_home / ".ssh").mkdir()
            (fake_home / ".synth-cred").write_text("SYNTH_DO_NOT_BIND\n", encoding="utf-8")
            (fake_home / ".ssh" / "id_synth").write_text("SYNTH_KEY\n", encoding="utf-8")
            fake_exe = fake_home / "bin" / "python3"
            fake_exe.write_text("#!/bin/sh\n", encoding="utf-8")

            old_home = os.environ.get("HOME")
            os.environ["HOME"] = str(fake_home)
            try:
                binds = _python_ro_binds(
                    executable=str(fake_exe),
                    prefix=str(fake_home),
                    base_prefix=str(fake_home),
                    version_info=(3, 12),
                )
            finally:
                if old_home is None:
                    os.environ.pop("HOME", None)
                else:
                    os.environ["HOME"] = old_home

            bound_srcs = {src.resolve() for src, _dst in binds}
            self.assertNotIn(fake_home.resolve(), bound_srcs)
            self.assertNotIn((fake_home / ".synth-cred").resolve(), bound_srcs)
            self.assertNotIn((fake_home / ".ssh").resolve(), bound_srcs)
            self.assertIn(fake_exe.resolve(), bound_srcs)

            # Ancestor bind case: HOME sits inside <prefix>/lib/python3.12; neither <prefix>/lib nor HOME may be bound
            anc_pref = Path(tmp) / "anc_prefix"
            (anc_pref / "bin").mkdir(parents=True)
            (anc_pref / "lib" / "python3.12").mkdir(parents=True)
            anc_exe = anc_pref / "bin" / "python3"
            anc_exe.write_text("#!/bin/sh\n", encoding="utf-8")
            anc_home = anc_pref / "lib" / "python3.12"
            (anc_home / ".synth-cred").write_text("SYNTH_ANC_SECRET\n", encoding="utf-8")
            old_home2 = os.environ.get("HOME")
            os.environ["HOME"] = str(anc_home)
            try:
                anc_binds = _python_ro_binds(
                    executable=str(anc_exe),
                    prefix=str(anc_pref),
                    base_prefix=str(anc_pref),
                    version_info=(3, 12),
                )
            finally:
                if old_home2 is None:
                    os.environ.pop("HOME", None)
                else:
                    os.environ["HOME"] = old_home2
            anc_bound_srcs = {src.resolve() for src, _dst in anc_binds}
            self.assertFalse(
                any(anc_home.resolve() == b or b in anc_home.resolve().parents for b in anc_bound_srcs),
                f"Ancestor bind exposed HOME: {anc_bound_srcs}",
            )

            # System-mount overlap check: if HOME sits under a system RO mount, _system_mount_home_masks masks it
            fake_sys = Path(tmp) / "fake_sys_usr"
            fake_sys_home = fake_sys / "users" / "alice"
            fake_sys_home.mkdir(parents=True)
            old_home3 = os.environ.get("HOME")
            os.environ["HOME"] = str(fake_sys_home)
            try:
                masks = _system_mount_home_masks((str(fake_sys),))
            finally:
                if old_home3 is None:
                    os.environ.pop("HOME", None)
                else:
                    os.environ["HOME"] = old_home3
            self.assertIn(str(fake_sys_home.resolve()), masks)

    def test_qualification_schema_mirrors_classification_conditionals(self) -> None:
        schema_path = REPO_ROOT / "benchmarks" / "contracts" / "sandbox-qualification.v1.schema.json"
        schema = json.loads(schema_path.read_text(encoding="utf-8"))
        all_of = schema.get("allOf") or []
        self.assertGreaterEqual(len(all_of), 3)
        defs = schema.get("definitions") or {}
        self.assertIn("allProbesPass", defs)
        self.assertIn("noFailedProbes", defs)
        self.assertEqual(defs["allProbesPass"]["properties"]["arm_separation"]["properties"]["status"]["const"], "pass")
        self.assertEqual(defs["noFailedProbes"]["properties"]["arm_separation"]["properties"]["status"]["enum"], ["pass", "partial", "unsupported"])
        # Whitespace-only reviewer must be rejected by both schema (pattern \S) and validate_qualification()
        formal_then = all_of[0]["then"]["properties"]["independentReview"]["properties"]
        self.assertEqual(formal_then["reviewer"].get("pattern"), r"\S")
        with tempfile.TemporaryDirectory() as tmp:
            qual = run_qualification_battery(agent_id="nova-test", out_dir=Path(tmp) / "q", isolation_mode="unconfined")
            ws_rev = copy.deepcopy(qual)
            ws_rev["classification"] = "formally-qualified"
            ws_rev["b5Status"] = "established"
            for pname in ws_rev["probes"]:
                ws_rev["probes"][pname]["status"] = "pass"
            ws_rev["independentReview"] = {
                "reviewer": " ",
                "reviewedAtUtc": "2026-12-08T23:00:00Z",
                "verdict": "approved",
            }
            ws_rev = seal_payload(ws_rev)
            self.assertTrue(any("reviewer" in e for e in validate_qualification(ws_rev)))

    def test_validate_qualification_rejects_inflated_classification_and_runner_gate(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            qual = run_qualification_battery(agent_id="nova-test", out_dir=Path(tmp) / "q", isolation_mode="unconfined")
            # Inflating to candidate-for-formal-review when probes are partial must be rejected
            inflated = copy.deepcopy(qual)
            inflated["classification"] = "candidate-for-formal-review"
            inflated = seal_payload(inflated)
            errs = validate_qualification(inflated)
            self.assertTrue(any("candidate-for-formal-review" in e for e in errs))

            # Downgrading a probe to 'fail' while keeping 'partially-qualified' must be rejected
            failed_pq = copy.deepcopy(qual)
            failed_pq["classification"] = "partially-qualified"
            failed_pq["probes"]["arm_separation"]["status"] = "fail"
            failed_pq = seal_payload(failed_pq)
            errs_fail = validate_qualification(failed_pq)
            self.assertTrue(any("partially-qualified" in e for e in errs_fail))

            # Verify runner never grants clean-isolated when qualification probes did not all pass
            smoke_receipt = run_benchmark_request(
                request_path=REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json",
                repo_root=REPO_ROOT,
                out_dir=Path(tmp) / "smoke",
                agent_id="nova-test",
                qualification_path=Path(tmp) / "q" / "qualification.json",
                isolation_mode="unconfined",
            )
            self.assertNotEqual(smoke_receipt["evidenceAxes"]["environmentIntegrity"], "clean-isolated")

    def test_claim_verdict_roundtrip_and_fail_closed_mismatch(self) -> None:
        issue = {
            "number": 399,
            "state": "OPEN",
            "labels": [{"name": "benchmark-request"}, {"name": "bench-state:ready"}],
            "comments": [
                {
                    "databaseId": 7771234,
                    "createdAt": "2026-12-08T20:00:00Z",
                    "author": {"login": "mbtiongson1"},
                    "body": '```json\n{"type":"CLAIM_V1","requestId":"BREQ-2026-0001-SMOKE","agentId":"nova-test","runId":"RUN-TEST-777","claimedAtUtc":"2026-12-08T20:00:00Z","leaseHours":24}\n```',
                }
            ],
        }
        now = datetime(2026, 12, 8, 20, 5, 0, tzinfo=timezone.utc)
        verdict = evaluate_issue_claim(
            issue,
            request_id="BREQ-2026-0001-SMOKE",
            agent_id="nova-test",
            run_id="RUN-TEST-777",
            now=now,
            issue_snapshot_sha256="d" * 64,
        )
        self.assertTrue(verdict["postClaimRaceBarrierPassed"])
        self.assertEqual(verdict["activeClaim"]["commentNumericId"], 7771234)
        self.assertEqual(validate_claim_verdict(verdict, expected_request_id="BREQ-2026-0001-SMOKE", expected_agent_id="nova-test"), [])
        self.assertTrue(validate_claim_verdict(verdict, expected_request_id="BREQ-OTHER", expected_agent_id="nova-test"))

        with tempfile.TemporaryDirectory() as tmp:
            vpath = Path(tmp) / "claim-verdict.json"
            vpath.write_text(strict_json_dumps(verdict, indent=2), encoding="utf-8")
            receipt = run_benchmark_request(
                request_path=REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json",
                repo_root=REPO_ROOT,
                out_dir=Path(tmp) / "smoke",
                agent_id="nova-test",
                run_id="RUN-TEST-777",
                claim_verdict_path=vpath,
            )
            self.assertEqual(receipt["runId"], "RUN-TEST-777")
            self.assertEqual(receipt["claimVerification"]["commentNumericId"], 7771234)
            self.assertTrue(receipt["claimVerification"]["postClaimRaceBarrierPassed"])
            self.assertEqual(validate_result(receipt), [])

            # Mismatched agentId must fail closed
            with self.assertRaises(ValueError):
                run_benchmark_request(
                    request_path=REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0001-SMOKE.json",
                    repo_root=REPO_ROOT,
                    out_dir=Path(tmp) / "smoke-bad",
                    agent_id="other-agent",
                    claim_verdict_path=vpath,
                )

    def test_gaia_fuse_v2_runs_upstream_validate_sh_and_separates_modes(self) -> None:
        req_path = REPO_ROOT / "benchmarks" / "requests" / "BREQ-2026-0005-GAIA-FUSE-V2.json"
        with tempfile.TemporaryDirectory() as tmp:
            out_dir = Path(tmp) / "fuse-v2-out"
            receipt = run_benchmark_request(
                request_path=req_path,
                repo_root=REPO_ROOT,
                out_dir=out_dir,
                agent_id="nova-test",
            )
            self.assertEqual(receipt["status"], "completed")
            self.assertEqual(receipt["evidenceAxes"]["experimentalStrength"], "exploratory-comparison")
            self.assertEqual(len(receipt["trials"]), 12)
            self.assertAlmostEqual(receipt["armSummaries"]["fuse-baseline-grep"]["meanPassRate"], 0.5)
            self.assertAlmostEqual(receipt["armSummaries"]["fuse-comparator-structure"]["meanPassRate"], 0.6)
            self.assertAlmostEqual(receipt["armSummaries"]["fuse-upstream-heuristic"]["meanPassRate"], 0.9)
            self.assertAlmostEqual(receipt["armSummaries"]["fuse-upstream-default"]["meanPassRate"], 0.9)
            self.assertEqual(
                receipt["armSummaries"]["fuse-upstream-default"]["repetitionIndependence"],
                "deterministic-repeats-not-independent-samples",
            )
            for tr in receipt["trials"]:
                self.assertEqual(tr["exitCode"], 0)
                self.assertEqual(len(tr["stdoutSha256"]), 64)
            # Check heuristic vs default mode behavior
            h_trial = next(t for t in receipt["trials"] if t["armId"] == "fuse-upstream-heuristic")
            h_cases = {c["id"]: c for c in h_trial["caseResults"]}
            self.assertEqual(h_cases["FUSE-08"]["observedParserMode"], "heuristic")
            self.assertFalse(h_cases["FUSE-08"]["agreedStrictPolicy"])
            d_trial = next(t for t in receipt["trials"] if t["armId"] == "fuse-upstream-default")
            d_cases = {c["id"]: c for c in d_trial["caseResults"]}
            if os.environ.get("GAIA_REQUIRE_PYYAML") == "1":
                self.assertEqual(d_cases["FUSE-06"]["observedParserMode"], "PyYAML")
            if d_cases["FUSE-06"]["observedParserMode"] == "PyYAML":
                self.assertTrue(d_cases["FUSE-06"]["agreedYamlAndMetadata"])
                self.assertFalse(d_cases["FUSE-06"]["agreedStrictPolicy"])
                self.assertTrue(d_cases["FUSE-08"]["agreedStrictPolicy"])
            self.assertEqual(validate_result(receipt), [])
            self.assertGreater(len(harness_source_tree_hash()), 0)

            # Tamper test: mutating upstream/validate.sh in a copied bundle must fail pinnedArtifacts SHA check
            fake_repo = Path(tmp) / "fake_repo"
            shutil.copytree(REPO_ROOT / "benchmarks" / "fixtures" / "gaia-fuse-v2", fake_repo / "benchmarks" / "fixtures" / "gaia-fuse-v2")
            (fake_repo / "benchmarks" / "fixtures" / "gaia-fuse-v2" / "upstream" / "validate.sh").write_text("#!/bin/sh\necho tampered\n")
            mod_req = copy.deepcopy(json.loads(req_path.read_text()))
            mod_req["fixtures"]["bundleSha256"] = tree_v1_hash(fake_repo / "benchmarks" / "fixtures" / "gaia-fuse-v2")
            mod_req_p = Path(tmp) / "mod_req.json"
            mod_req_p.write_text(json.dumps(mod_req), encoding="utf-8")
            with self.assertRaises(ValueError):
                run_benchmark_request(
                    request_path=mod_req_p,
                    repo_root=fake_repo,
                    out_dir=Path(tmp) / "tamper-out",
                    agent_id="nova-test",
                )


if __name__ == "__main__":
    unittest.main()

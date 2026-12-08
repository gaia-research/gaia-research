#!/usr/bin/env python3
"""CLI entrypoint for the portable Gaia Research benchmark harness."""

from __future__ import annotations

import argparse
import sys
from pathlib import Path

from gaia_bench import __version__
from gaia_bench.claims import evaluate_issue_claim
from gaia_bench.contracts import validate_qualification, validate_request, validate_result
from gaia_bench.hashing import scan_for_leaks, sha256_bytes, strict_json_dumps, strict_json_loads, tree_v1_hash
from gaia_bench.probe import collect_environment_probe
from gaia_bench.qualify import run_qualification_battery
from gaia_bench.runner import run_benchmark_request


def _repo_root_default() -> Path:
    return Path(__file__).resolve().parents[2]


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="gaia-bench", description="Portable Gaia Research benchmark harness")
    parser.add_argument("--version", action="version", version=f"gaia-bench {__version__}")
    sub = parser.add_subparsers(dest="command", required=True)

    p_hash = sub.add_parser("hash", help="Compute deterministic tree-v1 SHA-256 hash of a directory")
    p_hash.add_argument("directory", type=Path)

    p_probe = sub.add_parser("probe", help="Run non-destructive environment capability probe")
    p_probe.add_argument("--out", type=Path, default=None, help="Optional JSON output file")

    p_qual = sub.add_parser("qualify", help="Run 9-probe non-destructive B5 isolation qualification battery")
    p_qual.add_argument("--agent-id", default="nova-gaia")
    p_qual.add_argument("--out", type=Path, required=True, help="Output directory outside trial workspace")
    p_qual.add_argument("--fixture-bundle", type=Path, default=None)
    p_qual.add_argument("--isolation-mode", choices=("auto", "enforced", "unconfined"), default="auto")
    p_qual.add_argument("--repo-root", type=Path, default=_repo_root_default())
    p_qual.add_argument("--claim-verdict", type=Path, default=None, help="Optional verified output from claim-check --out")

    p_val = sub.add_parser("validate", help="Validate request, result, or qualification JSON")
    group = p_val.add_mutually_exclusive_group(required=True)
    group.add_argument("--request", type=Path)
    group.add_argument("--result", type=Path)
    group.add_argument("--qualification", type=Path)
    p_val.add_argument("--repo-root", type=Path, default=_repo_root_default())
    p_val.add_argument("--check-bundle-hash", action="store_true")

    p_run = sub.add_parser("run", help="Execute a benchmark request specification")
    p_run.add_argument("--request", type=Path, required=True)
    p_run.add_argument("--out", type=Path, required=True)
    p_run.add_argument("--agent-id", default="nova-gaia")
    p_run.add_argument("--repo-root", type=Path, default=_repo_root_default())
    p_run.add_argument("--adapter-cmd", default=None)
    p_run.add_argument("--qualification", type=Path, default=None)
    p_run.add_argument("--isolation-mode", choices=("auto", "enforced", "unconfined"), default="auto")
    p_run.add_argument("--run-id", default=None, help="Optional caller runId matching active CLAIM_V1 lease")
    p_run.add_argument("--claim-verdict", type=Path, default=None, help="Optional verified output from claim-check --out")

    p_claim = sub.add_parser("claim-check", help="Check GitHub issue lifecycle & claim conflict state")
    p_claim.add_argument("--issue-json", type=Path, required=True, help="JSON from gh issue view --json number,state,labels,comments,assignees")
    p_claim.add_argument("--events-json", type=Path, default=None, help="Optional JSON array from gh api repos/.../issues/<n>/events")
    p_claim.add_argument("--request-id", required=True)
    p_claim.add_argument("--agent-id", default="nova-gaia")
    p_claim.add_argument("--run-id", default=None)
    p_claim.add_argument("--out", type=Path, default=None, help="Optional path to save leak-checked claim verdict JSON")

    args = parser.parse_args(argv)

    if args.command == "hash":
        print(tree_v1_hash(args.directory))
        return 0

    if args.command == "probe":
        info = collect_environment_probe()
        text = strict_json_dumps(info, indent=2, ensure_ascii=False) + "\n"
        if args.out:
            args.out.parent.mkdir(parents=True, exist_ok=True)
            args.out.write_text(text, encoding="utf-8")
        print(text, end="")
        return 0

    if args.command == "qualify":
        receipt = run_qualification_battery(
            agent_id=args.agent_id,
            out_dir=args.out,
            fixture_bundle=args.fixture_bundle,
            isolation_mode=args.isolation_mode,
            repo_root=args.repo_root,
            claim_verdict_path=args.claim_verdict,
        )
        print(strict_json_dumps(receipt, indent=2, ensure_ascii=False))
        return 0 if receipt.get("executionProfile", {}).get("recommendedLane") != "blocked-remediation-required" else 4

    if args.command == "validate":
        try:
            if args.request:
                data = strict_json_loads(args.request.read_text(encoding="utf-8"))
                errors = validate_request(data)
                if not errors and args.check_bundle_hash:
                    bundle_dir = (args.repo_root / data["fixtures"]["bundlePath"]).resolve()
                    actual = tree_v1_hash(bundle_dir)
                    expected = data["fixtures"]["bundleSha256"]
                    if actual != expected:
                        errors.append(f"bundleSha256 mismatch: expected {expected}, actual {actual}")
            elif args.result:
                data = strict_json_loads(args.result.read_text(encoding="utf-8"))
                errors = validate_result(data)
            else:
                data = strict_json_loads(args.qualification.read_text(encoding="utf-8"))
                errors = validate_qualification(data)
        except ValueError:
            errors = ["invalid JSON payload (malformed syntax or non-finite numeric constant)"]

        if errors:
            print(strict_json_dumps({"valid": False, "errors": errors}, indent=2), file=sys.stderr)
            return 3
        print(strict_json_dumps({"valid": True, "errors": []}, indent=2))
        return 0

    if args.command == "run":
        receipt = run_benchmark_request(
            request_path=args.request,
            repo_root=args.repo_root,
            out_dir=args.out,
            agent_id=args.agent_id,
            adapter_cmd=args.adapter_cmd,
            qualification_path=args.qualification,
            isolation_mode=args.isolation_mode,
            run_id=args.run_id,
            claim_verdict_path=args.claim_verdict,
        )
        summary = {
            "requestId": receipt["requestId"],
            "runId": receipt["runId"],
            "status": receipt["status"],
            "evidenceClass": receipt["evidenceClass"],
            "b5Status": receipt["b5"]["status"],
            "activeBackend": (receipt.get("isolationBackend") or {}).get("activeBackend"),
            "allAcceptanceMet": receipt["acceptanceResults"]["allMet"],
            "sealSha256": receipt["seal"]["canonicalSealSha256"],
            "resultFile": str((args.out / "result.json").name),
        }
        print(strict_json_dumps(summary, indent=2))
        return 0 if receipt["status"] == "completed" else 4

    if args.command == "claim-check":
        issue_bytes = args.issue_json.read_bytes()
        issue_sha = sha256_bytes(issue_bytes)
        issue_obj = strict_json_loads(issue_bytes.decode("utf-8"))
        events_sha = None
        if args.events_json is not None:
            events_bytes = args.events_json.read_bytes()
            events_sha = sha256_bytes(events_bytes)
            events_obj = strict_json_loads(events_bytes.decode("utf-8"))
            if isinstance(issue_obj, dict) and isinstance(events_obj, list):
                issue_obj["labelEvents"] = events_obj
        verdict = evaluate_issue_claim(
            issue_obj,
            request_id=args.request_id,
            agent_id=args.agent_id,
            run_id=args.run_id,
            issue_snapshot_sha256=issue_sha,
            events_snapshot_sha256=events_sha,
        )
        leaks = scan_for_leaks(verdict, at="claimVerdict")
        if leaks:
            raise RuntimeError(f"Refusing to emit claim verdict due to leak findings: {leaks}")
        rendered = strict_json_dumps(verdict, indent=2, ensure_ascii=False) + "\n"
        if args.out is not None:
            args.out.parent.mkdir(parents=True, exist_ok=True)
            args.out.write_text(rendered, encoding="utf-8")
        print(rendered, end="")
        return 0 if verdict["claimable"] else 3

    return 2


if __name__ == "__main__":
    raise SystemExit(main())

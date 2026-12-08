"""Deterministic upstream-pinned evaluator for gaia-fuse-v2.

Executes the exact unmodified upstream gaia-research/skill-fuse@87f8d3be
scripts/validate.sh artifact inside isolated per-case temp files while
verifying artifact SHA-256 digests before running any cases.
"""

from __future__ import annotations

import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import tempfile
from pathlib import Path

EXPECTED_VALIDATE_SH_SHA256 = "d6a0748e32e85441caa82b7049862df5c31cbe41391baf7ed0ac4f74931fd832"
EXPECTED_SKILL_MD_SHA256 = "9738237c2c048b8a443cd6b9711f27f487336036774ac000c465c9f037eb1ea7"


def _sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def eval_baseline_grep(text: str) -> tuple[bool, str, int]:
    """Naive pre-#7 grep check mimicking substring-only verification."""
    lines = text.splitlines()
    ok = len(lines) >= 3 and lines[0].strip() == "---" and ("name:" in text and "description:" in text)
    return ok, "regex-baseline", 0 if ok else 1


def eval_sham_structure(text: str) -> tuple[bool, str, int]:
    """Neutral delimiter + key-line wrapper without YAML scalar parsing."""
    lines = text.splitlines()
    if len(lines) < 3 or lines[0].strip() != "---":
        return False, "sham-structure", 1
    end_idx = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
    if end_idx is None:
        return False, "sham-structure", 1
    fm = "\n".join(lines[1:end_idx])
    has_name = bool(re.search(r"^name:\s*\S+", fm, re.MULTILINE))
    has_desc = bool(re.search(r"^description:\s*\S+", fm, re.MULTILINE))
    ok = has_name and has_desc
    return ok, "sham-structure", 0 if ok else 1


def _run_upstream_validate(text: str, *, validate_sh: Path, force_heuristic: bool) -> tuple[bool, str, int]:
    bash_bin = shutil.which("bash")
    if not bash_bin:
        raise RuntimeError("bash binary not found for upstream validate.sh execution")
    env = dict(os.environ)
    if force_heuristic:
        env["VALIDATE_NO_YAML"] = "1"
    else:
        env.pop("VALIDATE_NO_YAML", None)

    with tempfile.NamedTemporaryFile(mode="w", suffix=".md", encoding="utf-8", delete=True) as tf:
        tf.write(text)
        tf.flush()
        proc = subprocess.run(
            [bash_bin, str(validate_sh), tf.name],
            env=env,
            capture_output=True,
            text=True,
            timeout=10,
        )
    stderr_text = proc.stderr or ""
    if "parser: PyYAML" in stderr_text:
        mode = "PyYAML"
    elif "parser: heuristic" in stderr_text:
        mode = "heuristic"
    else:
        mode = "structural-early-exit"
    return proc.returncode == 0, mode, int(proc.returncode)


def _pyyaml_version() -> str | None:
    try:
        import yaml  # type: ignore

        return str(getattr(yaml, "__version__", "installed"))
    except Exception:
        return None


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--arm-id", required=True)
    parser.add_argument("--bundle-dir", type=Path, required=True)
    parser.add_argument("--trial-index", type=int, default=0)
    args = parser.parse_args()

    bundle_dir = args.bundle_dir.resolve()
    validate_sh = bundle_dir / "upstream" / "validate.sh"
    skill_md = bundle_dir / "upstream" / "SKILL.md"
    if not validate_sh.is_file() or not skill_md.is_file():
        raise SystemExit("Missing upstream/validate.sh or upstream/SKILL.md inside bundle")
    if _sha256_file(validate_sh) != EXPECTED_VALIDATE_SH_SHA256:
        raise SystemExit("SHA-256 mismatch on upstream/validate.sh")
    if _sha256_file(skill_md) != EXPECTED_SKILL_MD_SHA256:
        raise SystemExit("SHA-256 mismatch on upstream/SKILL.md")

    valid_arms = {
        "fuse-baseline-grep",
        "fuse-comparator-structure",
        "fuse-upstream-heuristic",
        "fuse-upstream-default",
    }
    if args.arm_id not in valid_arms:
        raise SystemExit(f"Unknown armId for gaia-fuse-v2: {args.arm_id}")

    cases = json.loads((bundle_dir / "cases.json").read_text(encoding="utf-8"))["cases"]
    pyyaml_ver = _pyyaml_version()
    results = []
    strict_pass_count = 0

    for case in cases:
        content = case["content"]
        if args.arm_id == "fuse-baseline-grep":
            predicted, mode, exit_code = eval_baseline_grep(content)
        elif args.arm_id == "fuse-comparator-structure":
            predicted, mode, exit_code = eval_sham_structure(content)
        elif args.arm_id == "fuse-upstream-heuristic":
            predicted, mode, exit_code = _run_upstream_validate(
                content,
                validate_sh=validate_sh,
                force_heuristic=True,
            )
        else:
            predicted, mode, exit_code = _run_upstream_validate(
                content,
                validate_sh=validate_sh,
                force_heuristic=False,
            )

        strict_ok = predicted == bool(case["expectedStrictPolicyAccept"])
        yaml_meta_ok = predicted == bool(case["expectedYamlAndMetadataAccept"])
        if strict_ok:
            strict_pass_count += 1
        results.append(
            {
                "id": case["id"],
                "category": case["category"],
                "expected": bool(case["expectedStrictPolicyAccept"]),
                "expectedStrictPolicy": bool(case["expectedStrictPolicyAccept"]),
                "expectedYamlAndMetadata": bool(case["expectedYamlAndMetadataAccept"]),
                "predicted": predicted,
                "passed": strict_ok,
                "agreedStrictPolicy": strict_ok,
                "agreedYamlAndMetadata": yaml_meta_ok,
                "observedParserMode": mode,
                "scriptExitCode": exit_code,
            }
        )

    total = len(cases)
    payload = {
        "passed": strict_pass_count == total,
        "passRate": round(strict_pass_count / total, 4) if total else 0.0,
        "caseResults": results,
        "upstreamArtifactsVerified": {
            "validateShSha256": EXPECTED_VALIDATE_SH_SHA256,
            "skillMdSha256": EXPECTED_SKILL_MD_SHA256,
        },
        "pyyamlVersion": pyyaml_ver,
    }
    print(json.dumps(payload))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

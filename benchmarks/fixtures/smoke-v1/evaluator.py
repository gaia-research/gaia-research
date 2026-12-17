"""Deterministic evaluator for smoke-v1."""

from __future__ import annotations

import argparse
import importlib.util
import json
from pathlib import Path

ARM_MODULES = {
    "smoke-baseline": Path("arms/baseline.py"),
    "smoke-placebo-route-matched": Path("arms/placebo-route-matched.py"),
    "smoke-skill-enabled": Path("arms/skill-enabled.py"),
}


def load_arm_fn(module_path: Path):
    spec = importlib.util.spec_from_file_location("arm_mod", module_path)
    if spec is None or spec.loader is None:
        raise RuntimeError(f"Could not load module: {module_path}")
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod.classify_skill_markdown


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--arm-id", required=True)
    parser.add_argument("--bundle-dir", type=Path, required=True)
    parser.add_argument("--trial-index", type=int, default=0)
    args = parser.parse_args()

    rel = ARM_MODULES.get(args.arm_id)
    if rel is None:
        raise SystemExit(f"Unknown smoke armId: {args.arm_id}")

    classify = load_arm_fn(args.bundle_dir / rel)
    cases = json.loads((args.bundle_dir / "cases.json").read_text(encoding="utf-8"))["cases"]
    results = []
    passed_count = 0
    for case in cases:
        predicted = bool(classify(case["content"]))
        ok = predicted == bool(case["expectedValid"])
        if ok:
            passed_count += 1
        results.append(
            {
                "id": case["id"],
                "expected": case["expectedValid"],
                "predicted": predicted,
                "passed": ok,
            }
        )

    total = len(cases)
    payload = {
        "passed": passed_count == total,
        "passRate": round(passed_count / total, 4) if total else 0.0,
        "caseResults": results,
    }
    print(json.dumps(payload))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

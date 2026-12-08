"""Deterministic component evaluator for gaia-fuse-v1."""

from __future__ import annotations

import argparse
import json
import re
from pathlib import Path

KEY_VAL_RE = re.compile(r"^([A-Za-z_-]+):[ \t]+(.+)$")


def eval_baseline(text: str) -> bool:
    """Naive regex baseline mimicking pre-#7 grep checks: misses quoting/escaping defects."""
    lines = text.splitlines()
    if len(lines) < 3 or lines[0].strip() != "---":
        return False
    return "name:" in text and "description:" in text


def eval_placebo(text: str) -> bool:
    """Route-matched neutral wrapper: checks delimiter closure + non-empty keys without YAML scalar grammar."""
    lines = text.splitlines()
    if len(lines) < 3 or lines[0].strip() != "---":
        return False
    end_idx = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
    if end_idx is None:
        return False
    fm = "\n".join(lines[1:end_idx])
    has_name = bool(re.search(r"^name:\s*\S+", fm, re.MULTILINE))
    has_desc = bool(re.search(r"^description:\s*\S+", fm, re.MULTILINE))
    return has_name and has_desc


def eval_fuse_validator_rules(text: str) -> bool:
    """Reference offline implementation mirroring skill-fuse scripts/validate.sh heuristic rules."""
    lines = text.splitlines()
    if not lines or lines[0].strip() != "---":
        return False
    end_idx = next((i for i in range(1, len(lines)) if lines[i].strip() == "---"), None)
    if end_idx is None:
        return False

    fm_lines = lines[1:end_idx]
    fields: dict[str, str] = {}
    for line in fm_lines:
        m = KEY_VAL_RE.match(line)
        if not m:
            continue
        key, val = m.group(1), m.group(2).strip()
        if val.startswith('"'):
            inner = val[1:].replace("\\\\", "").replace('\\"', "")
            if not inner.endswith('"') or '"' in inner[:-1]:
                return False
            fields[key] = inner[:-1].strip()
        elif val.startswith("'") and val.endswith("'") and len(val) >= 2:
            fields[key] = val[1:-1].strip()
        elif val.startswith(("[", "{", "|", ">", "&", "*", "!")):
            fields[key] = val
        else:
            if ": " in val or " #" in val:
                return False
            fields[key] = val.strip()

    return bool(fields.get("name")) and bool(fields.get("description"))


EVALUATORS = {
    "fuse-baseline-grep": eval_baseline,
    "fuse-placebo-route-matched": eval_placebo,
    "fuse-skill-enabled": eval_fuse_validator_rules,
}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--arm-id", required=True)
    parser.add_argument("--bundle-dir", type=Path, required=True)
    parser.add_argument("--trial-index", type=int, default=0)
    args = parser.parse_args()

    fn = EVALUATORS.get(args.arm_id)
    if fn is None:
        raise SystemExit(f"Unknown armId for gaia-fuse-v1: {args.arm_id}")

    cases = json.loads((args.bundle_dir / "cases.json").read_text(encoding="utf-8"))["cases"]
    results = []
    passed_count = 0
    for case in cases:
        predicted = bool(fn(case["content"]))
        ok = predicted == bool(case["expectedValid"])
        if ok:
            passed_count += 1
        results.append(
            {
                "id": case["id"],
                "category": case["category"],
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

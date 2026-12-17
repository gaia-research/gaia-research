"""NOVA-002: offline Cost CLI with a synthetic Claude Code project."""
import hashlib
import json
import platform
import shutil
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

SOURCE_SHA = "10e6e1c651c20f64b166212c07069c8bd54f76afdad35425b535046c99730691"
PRICE = {"nova-fixture": {"input": 0.000001, "output": 0.00001}}


def usage(tag, inp, out):
    return {
        "type": "assistant", "sessionId": "S", "requestId": f"req-{tag}",
        "timestamp": "2026-12-08T00:00:00Z",
        "message": {"id": f"msg-{tag}", "model": "nova-fixture",
                    "usage": {"input_tokens": inp, "output_tokens": out}},
    }


def write_records(path, records):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("".join(json.dumps(row) + "\n" for row in records), encoding="utf-8")


def case(source, layout, referenced):
    with TemporaryDirectory() as folder:
        home = Path(folder)
        shutil.copyfile(source, home / "cost.py")
        (home / "prices.json").write_text(json.dumps(PRICE), encoding="utf-8")
        project = home / ".claude" / "projects" / "fixture"
        rows = [usage("main", 1000, 30)]
        if referenced:
            rows.append({"toolUseResult": {"agentId": "a1"}})
        write_records(project / "S.jsonl", rows)
        child_dir = project / "S" / "subagents"
        if layout == "nested":
            child_dir /= "workflows/wf_fixture"
        write_records(child_dir / "agent-a1.jsonl", [usage("child", 2000, 60)])
        result = subprocess.run(
            [sys.executable, "-I", str(home / "cost.py"), "--harness", "claude-code",
             "--session", "S", "--run-report", "--json", "--strict", "--offline"],
            cwd=home, env={"HOME": folder, "USERPROFILE": folder,
                           "SKILL_COST_NO_AUTO_REFRESH": "1"},
            capture_output=True, text=True, timeout=15,
        )
        report = json.loads(result.stdout)
        tokens = report["measuredTokens"]
        return {
            "layout": layout, "referenced": referenced, "exit": result.returncode,
            "complete": report["complete"], "files": len(report["files"]),
            "input": tokens["input"], "output": tokens["output"],
            "fictional_public_rate_usd": report["publicRateUsdEquivalent"]["usd"],
            "incomplete_reasons": report["incompleteReasons"],
        }


def main():
    source = Path(sys.argv[1]).resolve()
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    if digest != SOURCE_SHA:
        raise SystemExit(f"Unexpected source hash: {digest}")
    rows = [case(source, layout, ref) for layout in ("direct", "nested") for ref in (False, True)]
    expected = [
        (0, True, 2, 3000, 90, 0.0039),
        (0, True, 2, 3000, 90, 0.0039),
        (0, True, 1, 1000, 30, 0.0013),
        (3, False, 1, 1000, 30, 0.0013),
    ]
    keys = ("exit", "complete", "files", "input", "output", "fictional_public_rate_usd")
    assert [tuple(row[key] for key in keys) for row in rows] == expected, rows
    assert all(not row["incomplete_reasons"] for row in rows[:3]), rows
    assert "no subagent transcript was found" in str(rows[3]["incomplete_reasons"]), rows
    print(json.dumps({"python": platform.python_version(), "source_sha256": digest,
                      "fictional_per_token_rates": PRICE, "cases": rows}, indent=2))


if __name__ == "__main__":
    main()

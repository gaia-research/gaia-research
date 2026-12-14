"""NOVA-003. Usage: python replay.py QUICK_VALIDATE_PY SKILLS_REF_SRC"""
import hashlib
from importlib.metadata import version
import json
import platform
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import yaml

PIN_QUICK = "67cf5703402013936c8fb75ad6a1afecd8841d45cc5e606b634eb05825fde365"
REF_FILES = {
    "__init__": "a3da705c4847ac19c016f67e3a6c56a94e160986a823d148c21dca4c9b312b4a",
    "parser": "9a74c9a90eb217b82bec27570332eab74547acfbee2973c0a8bcd23f6c7bc211",
    "validator": "b5ee3d8537c83c959c31c2cb080a5227646ede5aea545f1ac835ed3c4645f6c5",
    "models": "c6645fcfc04c78e773657856e8c6058e43951ce283e9b303ca721df1acac6a7b",
    "errors": "5780d314db735400c3959d20ed19a8c59445786d35a1a1b7cf368f01576d91f4",
    "prompt": "8ed90a61685b84050a8fde32e63d5f3f04c205b05bfc5f8ef4bb2f101cc9cf15",
}
REF = """import json,sys
from pathlib import Path
sys.path.insert(0,sys.argv[1])
from skills_ref import validate
print(json.dumps(validate(Path(sys.argv[2]))))
"""


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def run_case(case, quick, reference):
    with TemporaryDirectory() as d:
        home = Path(d)
        skill = home / case["folder"]
        skill.mkdir()
        (skill / "SKILL.md").write_text(
            "---\n" + case["yaml"] + "\n---\n\n# Filter rows\n", encoding="utf-8"
        )
        common = {"cwd": home, "env": {"HOME": d, "USERPROFILE": d},
                  "capture_output": True, "text": True, "timeout": 10}
        result = subprocess.run([sys.executable, "-I", "-B", str(quick), str(skill)], **common)
        if result.returncode not in (0, 1) or result.stderr:
            raise RuntimeError(f"{case['id']}: quick validator did not return a normal result")
        official = subprocess.run(
            [sys.executable, "-I", "-B", "-c", REF, str(reference), str(skill)],
            check=True, **common,
        )
        errors = json.loads(official.stdout)
        return {"id": case["id"], "expected": case["expected"],
                "quick_valid": result.returncode == 0, "quick_note": result.stdout.strip(),
                "reference_valid": not errors, "reference_errors": errors}


def main():
    quick, reference = (Path(a).resolve() for a in sys.argv[1:])
    if digest(quick) != PIN_QUICK or any(
        digest(reference / "skills_ref" / f"{name}.py") != sha
        for name, sha in REF_FILES.items()
    ):
        raise SystemExit("Pinned implementation hashes did not match")
    cases = json.loads(Path(__file__).with_name("fixtures.json").read_text(encoding="utf-8"))
    rows = [run_case(case, quick, reference) for case in cases]
    assert all(row["expected"] == row["reference_valid"] for row in rows)
    print(json.dumps({"python": platform.python_version(), "pyyaml": yaml.__version__,
                      "strictyaml": version("strictyaml"), "quick_sha256": PIN_QUICK, "reference_sha256": REF_FILES, "cases": rows},
                     indent=2))


if __name__ == "__main__":
    main()

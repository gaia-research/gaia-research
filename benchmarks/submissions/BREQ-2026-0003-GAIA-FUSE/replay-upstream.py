"""Replay pinned Skill Fuse validator on the unchanged public synthetic fixtures."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile

import yaml

PINNED = {
    "source": "87f8d3be73d5534d90913ed1a0eabd7cf3f53617",
    "research": "0b8be713dcc41ce72c7c2a14913838aed8572338",
    "validatorSha256": "d6a0748e32e85441caa82b7049862df5c31cbe41391baf7ed0ac4f74931fd832",
    "skillSha256": "9738237c2c048b8a443cd6b9711f27f487336036774ac000c465c9f037eb1ea7",
    "casesSha256": "736a28a77a012609a9aa7c147d88ca9fe3fbddd46f3d07c0c826a1630edfb760",
    "originalReceiptSha256": "4bf207fa5700170a4ab7f39e26e7c622a33b7ef4ebfd0a855f9a8570159f0937",
}

def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()

def inspect_yaml(content):
    lines = content.splitlines()
    if not lines or lines[0] != "---" or "---" not in lines[1:]:
        return {"frontmatter": "missing-or-unclosed", "yamlParses": None}
    end = lines.index("---", 1)
    try:
        obj = yaml.safe_load("\n".join(lines[1:end]))
    except yaml.YAMLError:
        return {"frontmatter": "present", "yamlParses": False}
    if not isinstance(obj, dict):
        return {"frontmatter": "present", "yamlParses": True, "mapping": False}
    return {
        "frontmatter": "present", "yamlParses": True, "mapping": True,
        "name": obj.get("name"), "description": obj.get("description"),
        "requiredNonblankStrings": all(isinstance(obj.get(k), str) and bool(obj[k].strip())
                                       for k in ("name", "description")),
    }

def main():
    p = argparse.ArgumentParser()
    p.add_argument("upstream", type=Path)
    p.add_argument("cases", type=Path)
    p.add_argument("original_receipt", type=Path)
    args = p.parse_args()
    validator = (args.upstream / "scripts/validate.sh").resolve()
    for path, key in ((validator, "validatorSha256"), (args.upstream / "SKILL.md", "skillSha256"),
                      (args.cases, "casesSha256"), (args.original_receipt, "originalReceiptSha256")):
        if digest(path) != PINNED[key]:
            raise SystemExit(f"Hash mismatch for {key}")
    if yaml.__version__ != "6.0.3":
        raise SystemExit("Expected PyYAML 6.0.3 in the replay interpreter")
    cases = json.loads(args.cases.read_text(encoding="utf-8"))["cases"]
    original = json.loads(args.original_receipt.read_text(encoding="utf-8"))
    mirrors = [t["caseResults"] for t in original["trials"] if t["armId"] == "fuse-skill-enabled"]
    assert len(mirrors) == 3 and all(m == mirrors[0] for m in mirrors)
    mirror = {c["id"]: c["predicted"] for c in mirrors[0]}
    bash = shutil.which("bash")
    if not bash:
        raise SystemExit("Bash is required")
    results = []
    with tempfile.TemporaryDirectory(prefix="fuse-validator-replay-") as tmp:
        work = Path(tmp)
        # Pin python3 for the validator to the same interpreter used by inspect_yaml.
        bindir = work / "bin"
        bindir.mkdir()
        (bindir / "python3").symlink_to(Path(sys.executable).absolute())
        env = {"PATH": str(bindir) + os.pathsep + os.defpath,
               "HOME": str(work), "TMPDIR": str(work), "LC_ALL": "C"}
        for c in cases:
            case_id = c["id"]
            if not re.fullmatch(r"FUSE-\d{2}", case_id):
                raise SystemExit("Unexpected fixture identifier")
            filename = case_id + ".md"
            content = c["content"]
            raw = content.encode("utf-8")
            (work / filename).write_bytes(raw)
            parsed = inspect_yaml(content)
            obs = {"id": case_id, "fixtureSha256": hashlib.sha256(raw).hexdigest(),
                   "fixtureLabel": c["expectedValid"], "mirrorAccepted": mirror[case_id],
                   "parseObservation": parsed, "modes": {}}
            if case_id == "FUSE-06":
                intended = "Handles #1 #2 #3 issues without quotes # trap"
                obs["semanticPreservation"] = {
                    "policy": "Illustrative intent: the entire authored description is meant as literal text",
                    "literalCandidate": intended, "parsedDescription": parsed.get("description"),
                    "preservesLiteralCandidate": parsed.get("description") == intended,
                }
            for mode, marker, settings in (
                ("default-pyyaml", "parser: PyYAML", {}),
                ("forced-heuristic", "parser: heuristic", {"VALIDATE_NO_YAML": "1"}),
            ):
                proc = subprocess.run([bash, str(validator), filename], cwd=work, env=env | settings,
                                      capture_output=True, text=True, timeout=10, check=False)
                parser = next((line for line in proc.stderr.splitlines() if line.startswith("parser: ")), None)
                if parsed["frontmatter"] == "present" and (not parser or not parser.startswith(marker)):
                    raise SystemExit(f"Parser mismatch for {case_id} in {mode}")
                if proc.returncode not in (0, 1):
                    raise SystemExit(f"Unexpected exit {proc.returncode} for {case_id} in {mode}")
                accepted = proc.returncode == 0
                obs["modes"][mode] = {"exitCode": proc.returncode, "accepted": accepted, "parserLine": parser,
                    "stdout": proc.stdout, "stderr": proc.stderr,
                    "agreesWithFixtureLabel": accepted == c["expectedValid"],
                    "agreesWithPythonMirror": accepted == mirror[case_id]}
            results.append(obs)
        bash_version = subprocess.check_output([bash, "--version"], text=True, env=env).splitlines()[0]
    data = {"kind": "offline-synthetic-component-supplement", "originalSeal": original["seal"]["canonicalSealSha256"],
            "pins": PINNED, "runtime": {"python": sys.version.split()[0], "pyyaml": yaml.__version__,
            "bash": bash_version}, "cases": results}
    print(json.dumps(data, indent=2, ensure_ascii=False, allow_nan=False))

if __name__ == "__main__":
    main()

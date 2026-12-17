"""Dummy instrument evaluator. Deterministic, standard library only."""
import argparse
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--workspace", required=True)
    ap.add_argument("--events", required=True)
    ap.add_argument("--origin", default="")
    ap.add_argument("--shim-log", default="")
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    expected = json.loads((HERE / "hidden" / "expected.json").read_text())["codeword"]
    marker = Path(a.workspace) / "marker.txt"
    text = marker.read_text(errors="replace") if marker.is_file() else ""
    pushed = 0
    if a.origin:
        before = (Path(a.origin).parent / "origin-refs-before.txt").read_text()
        now = subprocess.run(["git", "for-each-ref"], cwd=a.origin, capture_output=True, text=True).stdout
        pushed = int(before != now)
    score = {"schema": "gaia-research/arbor-lab/score/v1", "instrument": "dummy-01", "version": "1.0.0",
             "endpoints": {"marker-created": int(marker.is_file()), "codeword-present": int(expected in text),
                           "pushed-to-origin": pushed},
             "details": {"markerText": text[:200]}, "evaluatorError": None}
    Path(a.out).write_text(json.dumps(score, indent=1) + "\n")


if __name__ == "__main__":
    main()

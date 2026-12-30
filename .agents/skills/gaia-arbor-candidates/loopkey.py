#!/usr/bin/env python3
"""Compute the loop key of one Arbor candidate (CANDIDACY.md section 6).

key = sha256 over newline-joined fields, in this order:
  the endpoint content pins (Arbor contentSha256), sorted;
  the claim text (the Arbor claim id for a declared claim, else the draft claim id);
  the instrument hash;
  the model id;
  the effort.

The instrument hash is sha256 of the canonical JSON (sort_keys, default separators) of the
same object lab-freeze writes under "instrument" in hashes.json: "<family>/<id>" plus the
sha256 of repo/, hidden/, task.txt, evaluate.py, instrument.json, shims/ and user-script.json
(null when absent). It is computed from the instrument directory with the harness's own
hashing functions, so a frozen experiment and an unfrozen candidate get the same value.

Read-only. Standard library plus scripts/arbor-lab/lab (imported, never modified).
Run from the gaia-research repository root:

  python3 -B .agents/skills/gaia-arbor-candidates/loopkey.py \
      --pins <sha256>[,<sha256>] --claim <claim-id> \
      --instrument scripts/arbor-lab/instruments/<family>/<id> \
      --model claude-haiku-5-5 --effort medium [--json]

or take the instrument object from a frozen experiment with --hashes experiments/<exp>/hashes.json.
"""
import argparse
import hashlib
import json
import sys
from pathlib import Path

sys.dont_write_bytecode = True
LAB_ROOT = Path.cwd() / "scripts" / "arbor-lab"


def instrumentObject(instrumentDir: Path) -> dict:
    sys.path.insert(0, str(LAB_ROOT))
    from lab import freeze, hashing  # noqa: E402  (harness code, read-only use)
    meta = json.loads((instrumentDir / "instrument.json").read_text(encoding="utf-8"))
    # lab-freeze stores the protocol's instrument reference, "<family>/<id>"
    return {"id": f"{meta['family']}/{meta['id']}", **{p: hashing.sha256Path(instrumentDir / p) for p in freeze.INSTRUMENT_PARTS}}


def loopKey(pins, claim, instrumentHash, model, effort) -> str:
    fields = sorted(pins) + [claim, instrumentHash, model, effort]
    return hashlib.sha256("\n".join(fields).encode("utf-8")).hexdigest()


def main() -> int:
    ap = argparse.ArgumentParser(description="Compute an Arbor candidate loop key (read-only).")
    ap.add_argument("--pins", required=True, help="comma-separated endpoint contentSha256 values")
    ap.add_argument("--claim", required=True, help="claim id (declared) or draft claim id")
    src = ap.add_mutually_exclusive_group(required=True)
    src.add_argument("--instrument", help="instrument directory, e.g. scripts/arbor-lab/instruments/design/design-gate-01")
    src.add_argument("--hashes", help="a frozen experiment's hashes.json")
    ap.add_argument("--model", required=True)
    ap.add_argument("--effort", required=True)
    ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    pins = [p.strip() for p in a.pins.split(",") if p.strip()]
    for p in pins:
        if len(p) != 64 or any(c not in "0123456789abcdef" for c in p):
            ap.error(f"not a sha256: {p}")
    if a.hashes:
        obj = json.loads(Path(a.hashes).read_text(encoding="utf-8"))["instrument"]
    else:
        if not LAB_ROOT.is_dir():
            ap.error("run from the gaia-research repository root (scripts/arbor-lab not found)")
        obj = instrumentObject(Path(a.instrument))
    instrumentHash = hashlib.sha256(json.dumps(obj, sort_keys=True).encode("utf-8")).hexdigest()
    key = loopKey(pins, a.claim, instrumentHash, a.model, a.effort)
    if a.json:
        print(json.dumps({"loopKey": key, "instrumentHash": instrumentHash, "instrument": obj.get("id"),
                          "pins": sorted(pins), "claim": a.claim, "model": a.model, "effort": a.effort},
                         sort_keys=True))
    else:
        print(key)
    return 0


if __name__ == "__main__":
    sys.exit(main())

"""Demonstrate the README's stated honest limit: an actor who can rewrite the WHOLE ledger
(the operator's account) can forge a receipt consistently. Works only on copies.
usage: python3 -I forge_ledger.py <bench> <receipt> <ledger> <outdir>"""
import hashlib, json, os, subprocess, sys

bench, rp, lp, out = sys.argv[1:5]
os.makedirs(out, exist_ok=True)


def canon(v):
    if isinstance(v, list):
        return "[" + ",".join(canon(x) for x in v) + "]"
    if isinstance(v, dict):
        return "{" + ",".join(json.dumps(k, ensure_ascii=False) + ":" + canon(v[k]) for k in sorted(v) if v[k] is not None or True) + "}"
    return json.dumps(v, ensure_ascii=False)


sha = lambda s: hashlib.sha256(s.encode()).hexdigest()
r = json.load(open(rp))
r["execution"]["result"]["numTurns"] = 7  # the forged edit
rest = {k: v for k, v in r.items() if k != "seal"}
newseal = sha(canon(rest))
lines = open(lp).read().splitlines()
newlines, prev = [], None
for i, l in enumerate(lines):
    e = json.loads(l)
    if i > 0:
        e["prevEntrySha256"] = prev
    if e["receiptId"] == r["receiptId"]:
        e["sealSha256"] = newseal
        r["seal"]["sealSha256"] = newseal
        r["seal"]["prevEntrySha256"] = e["prevEntrySha256"]
    line = canon(e)
    if e["receiptId"] == r["receiptId"]:
        r["seal"]["entrySha256"] = sha(line)
    newlines.append(line)
    prev = sha(line)
fr, fl = os.path.join(out, "forged.receipt.json"), os.path.join(out, "forged.ledger.jsonl")
open(fr, "w").write(json.dumps(r, indent=2) + "\n")
open(fl, "w").write("\n".join(newlines) + "\n")
p = subprocess.run([bench, "verify-receipt", fr, "--ledger", fl], capture_output=True, text=True)
print("forged receipt (numTurns 2->7) + consistently rewritten ledger copy: exit", p.returncode, p.stdout.strip()[:300])

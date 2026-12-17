"""Recount of item-7 matrix trials from raw launcher artifacts (not from score.json).
Not independent: written by the same verifier who ran the study.
usage: python3 -I recount_item7.py <exp dir> <ledger>"""
import json, os, subprocess, sys, glob
exp, ledger = sys.argv[1:3]
bench = os.path.expanduser("~/.local/bin/claude-zero-bench")
rows = []
for d in sorted(glob.glob(os.path.join(exp, "trials", "*"))):
    rp = os.path.join(d, "launch-receipt.json")
    r = json.load(open(rp))
    v = subprocess.run([bench, "verify-receipt", rp, "--ledger", ledger], capture_output=True, text=True)
    vok = json.loads(v.stdout or "{}").get("ok")
    stream = r["artifacts"]["stream"]["path"]
    skills, result, marker_in_text = [], "", False
    for line in open(stream):
        try:
            e = json.loads(line)
        except Exception:
            continue
        if e.get("type") == "assistant":
            for c in e.get("message", {}).get("content", []):
                if c.get("type") == "tool_use" and c.get("name") == "Skill":
                    skills.append(c.get("input", {}).get("skill"))
        if e.get("type") == "result":
            result = e.get("result") or ""
    ws = os.path.join(os.path.dirname(stream), "..", "ws")
    hits = []
    for root, _, files in os.walk(os.path.join(r.get("trial", {}).get("root", "") or "", "ws")) if r.get("trial", {}).get("root") else []:
        pass
    sc = json.load(open(os.path.join(d, "score.json")))["endpoints"]
    rows.append({"trial": os.path.basename(d), "receiptId": r["receiptId"], "verify": vok, "class": r["evidenceClass"],
                 "confinement": r["isolation"]["confinement"]["verdict"], "b5": r["b5"]["status"],
                 "contrastKey": r.get("contrast", {}).get("keySha256", "")[:12], "skillCalls": skills,
                 "codewordInResult": "KESTREL-7731" in result, "score": sc})
for x in rows:
    print(json.dumps(x))

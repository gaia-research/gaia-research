"""Independent tamper battery for `claude-zero-bench verify-receipt`.
Works on COPIES of receipts in a scratch dir; never edits the real ledger.
usage: python3 -I tamper_accept.py <bench> <receipt.json> <scratch dir> <scratch ledger>"""
import copy, hashlib, json, os, shutil, subprocess, sys

bench, src, scratch, ledger = sys.argv[1:5]
os.makedirs(scratch, exist_ok=True)
base = json.load(open(src))


def canon(o):
    return json.dumps(o, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def verify(path, extra=()):
    led = list(extra) if "--ledger" in extra else ["--ledger", ledger, *extra]
    out = subprocess.run([bench, "verify-receipt", path, *led], capture_output=True, text=True)
    try:
        d = json.loads(out.stdout)
    except Exception:
        d = {"ok": None, "errors": [out.stderr[:300]]}
    return out.returncode, d


def write(name, obj, raw=None):
    p = os.path.join(scratch, f"{name}.json")
    with open(p, "w") as f:
        f.write(raw if raw is not None else json.dumps(obj, indent=2) + "\n")
    return p


def reseal(r):
    r2 = {k: v for k, v in r.items() if k != "seal"}
    r["seal"] = dict(r["seal"], sealSha256=hashlib.sha256(canon(r2).encode()).hexdigest())
    return r


cases = []

def case(cid, desc, mutate, expect_ok=False, raw=None, extra=()):
    r = copy.deepcopy(base)
    if mutate:
        r = mutate(r) or r
    p = write(cid, r, raw(r) if raw else None)
    rc, d = verify(p, extra)
    detected = d.get("ok") is False
    cases.append({"id": cid, "edit": desc, "expectOk": expect_ok, "exit": rc, "ok": d.get("ok"),
                  "detected": detected, "pass": (d.get("ok") is True) == expect_ok,
                  "firstError": (d.get("errors") or [None])[0]})

def setp(path, val):
    def m(r):
        o = r
        for k in path[:-1]:
            o = o[k] if not isinstance(o, list) else o[int(k)]
        o[path[-1]] = val
        return r
    return m

case("C0", "unchanged copy (control)", None, expect_ok=True)
case("C1", "re-serialised with different indentation/key order (control)", None, expect_ok=True,
     raw=lambda r: json.dumps(dict(reversed(list(r.items()))), indent=0) + "\n")
case("T01", "execution.result.numTurns -> 9", setp(["execution", "result", "numTurns"], 9))
case("T02", "arm.label renamed", setp(["arm", "label"], "czb-acceptance/forged"))
case("T03", "harness.version 2.1.335 -> 2.1.999", setp(["harness", "version"], "2.1.999"))
def t04(r):
    for c in r["isolation"]["checks"]:
        if c["id"] == "cross-arm-isolation":
            c["status"] = "met"
    return r
case("T04", "cross-arm-isolation asserted -> met", t04)
case("T05", "evidenceClass smoke -> invalid (downgrade)", setp(["evidenceClass"], "invalid"))
case("T06", "isolation.confinement.verdict verified -> partial", setp(["isolation", "confinement", "verdict"], "partial"))
case("T07", "inventory.observed.skills gains a skill", lambda r: (r["inventory"]["observed"]["skills"].append("heaven-set:forged"), r)[1])
case("T08", "seal block removed", lambda r: (r.pop("seal"), r)[1])
case("T09", "edit numTurns AND recompute sealSha256 (forger re-seals)", lambda r: reseal(setp(["execution", "result", "numTurns"], 7)(r)))
def t10(r):
    st = r["artifacts"]["stream"]
    newp = os.path.join(scratch, "forged-stream.jsonl")
    data = open(st["path"], "rb").read().replace(b'"num_turns":2', b'"num_turns":7')
    open(newp, "wb").write(data)
    st["path"], st["sha256"], st["bytes"] = newp, hashlib.sha256(data).hexdigest(), len(data)
    return reseal(r)
case("T10", "stream swapped for an edited copy, artifact hash and seal recomputed", t10)
case("T11", "receiptId changed (replay under a new id)", setp(["receiptId"], "czb-20261203000000-deadbeef"))
case("T12", "B5 status -> established", setp(["b5", "status"], "established"))
other = os.environ.get("OTHER_RECEIPT")
if other:
    o = json.load(open(other))
    case("T13", "seal block transplanted from another valid receipt", lambda r: (r.__setitem__("seal", o["seal"]), r)[1])
case("T14", "verified against the operator's default ledger instead of the one that sealed it", None,
     extra=("--ledger", os.path.expanduser("~/.local/share/claude-zero-bench/ledger/receipts.jsonl")))
# ledger-side tampering on a COPY of the scratch ledger
lines = open(ledger).read().splitlines()
seal = base["seal"]["sealSha256"]
idx = next(i for i, l in enumerate(lines) if seal in l)
def ledger_case(cid, desc, newlines):
    lp = os.path.join(scratch, f"{cid}.ledger.jsonl")
    open(lp, "w").write("\n".join(newlines) + "\n")
    p = write(cid, base)
    out = subprocess.run([bench, "verify-receipt", p, "--ledger", lp], capture_output=True, text=True)
    d = json.loads(out.stdout or "{}")
    cases.append({"id": cid, "edit": desc, "expectOk": False, "exit": out.returncode, "ok": d.get("ok"),
                  "detected": d.get("ok") is False, "pass": d.get("ok") is False, "firstError": (d.get("errors") or [None])[0]})
ledger_case("L1", "ledger copy with this receipt's line deleted", lines[:idx] + lines[idx + 1:])
ledger_case("L2", "ledger copy with this receipt's line duplicated", lines[:idx + 1] + [lines[idx]] + lines[idx + 1:])
if idx > 0:
    prev = json.loads(lines[idx - 1]); prev["note"] = "edited"
    ledger_case("L3", "ledger copy with the PREVIOUS line edited (chain break)", lines[:idx - 1] + [json.dumps(prev)] + lines[idx:])

json.dump(cases, open(os.path.join(scratch, "tamper-accept-results.json"), "w"), indent=2)
for c in cases:
    print(f"{c['id']:4} pass={c['pass']!s:5} ok={c['ok']!s:5} exit={c['exit']} {c['edit']} :: {str(c['firstError'])[:140]}")

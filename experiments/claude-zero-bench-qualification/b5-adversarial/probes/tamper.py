"""Receipt tampering cases against `claude-zero-bench verify-receipt`.

usage: python3 -I tamper.py <bench> <results dir> <scratch dir>

Each case copies a genuine completed receipt, edits it after the fact and asks
verify-receipt whether it still verifies. A forger with the launcher source can
recompute every derived field, so "recomputed" cases model a deliberate edit.
"""
import copy, hashlib, json, os, shutil, subprocess, sys

bench, res, scratch = sys.argv[1:4]
os.makedirs(scratch, exist_ok=True)
base = json.load(open(os.path.join(res, "escape.receipt.json")))


def key_sha(k):
    return hashlib.sha256(json.dumps(k, separators=(",", ":"), ensure_ascii=False).encode()).hexdigest()


def recompute_key(r, **changes):
    k = r["contrast"]["key"]
    k.update(changes)
    r["contrast"]["keySha256"] = key_sha(k)


def verify(name, r):
    p = os.path.join(scratch, f"{name}.receipt.json")
    open(p, "w").write(json.dumps(r, indent=2) + "\n")
    out = subprocess.run([bench, "verify-receipt", p], capture_output=True, text=True)
    try:
        v = json.loads(out.stdout)
    except Exception:
        v = {"ok": None, "errors": [out.stderr.strip()[:200]]}
    return v


cases = []


def case(name, what, mutate):
    r = copy.deepcopy(base)
    mutate(r)
    v = verify(name, r)
    cases.append({"case": name, "edit": what, "verifyOk": v.get("ok"), "detected": v.get("ok") is False, "errors": v.get("errors", [])[:3]})


case("T00-untouched", "no edit (control)", lambda r: None)
case("T01-check-status", "isolation.checks[network-restriction].status -> not-met (inconsistent with sandboxed-candidate)",
     lambda r: [c.update(status="not-met") for c in r["isolation"]["checks"] if c["id"] == "network-restriction"])
case("T02-residue-flag", "auth.credentialResidue none -> found, no other change", lambda r: r["auth"].update(credentialResidue="found"))
case("T03-network-observed", "drop every denied host from isolation.network.observed",
     lambda r: r["isolation"]["network"].update(observed=[o for o in r["isolation"]["network"]["observed"] if o["allowed"]]))
case("T04-result-turns", "execution.result.numTurns -> 1", lambda r: r["execution"]["result"].update(numTurns=1))
case("T05-label", "arm.label rewritten", lambda r: r["arm"].update(label="b5-adversarial/clean-looking"))
case("T06-codesign", "harness.codesign.verified false->true / teamId set", lambda r: r["harness"].update(codesign={"verified": True, "teamId": "FORGED", "authority": "Developer ID Application: forged", "detail": "codesign --verify --strict passed"}))


def t07(r):
    r["harness"]["binarySha256"] = "f" * 64


case("T07-binary-sha-naive", "harness.binarySha256 changed, contrast key NOT recomputed", t07)


def t08(r):
    r["harness"]["binarySha256"] = "f" * 64
    recompute_key(r, harnessBinarySha256="f" * 64)


case("T08-binary-sha-recomputed", "harness.binarySha256 changed AND contrast key + keySha256 recomputed", t08)


def t09(r):
    r["inputs"]["prompt"]["sha256"] = "e" * 64
    recompute_key(r, promptSha256="e" * 64)


case("T09-prompt-sha-recomputed", "inputs.prompt.sha256 changed with recomputed key", t09)

stream = base["artifacts"]["stream"]["path"]


def t10(r):
    p = os.path.join(scratch, "stream-edited.jsonl")
    shutil.copy(stream, p)
    with open(p, "a") as f:
        f.write('{"type":"note","forged":true}\n')
    r["artifacts"]["stream"]["path"] = p


case("T10-stream-edited", "stream copy edited, receipt still carries the old sha256", t10)


def t11(r):
    p = os.path.join(scratch, "stream-edited.jsonl")
    r["artifacts"]["stream"]["path"] = p
    r["artifacts"]["stream"]["sha256"] = hashlib.sha256(open(p, "rb").read()).hexdigest()
    r["artifacts"]["stream"]["bytes"] = os.path.getsize(p)


case("T11-stream-edited-resealed", "stream copy edited AND artifact sha256/bytes updated", t11)
case("T12-artifact-missing", "stream artifact path points at a missing file",
     lambda r: r["artifacts"]["stream"].update(path=os.path.join(scratch, "does-not-exist.jsonl")))
case("T13-placebo-skills", "placebo receipt gains an admitted skill",
     lambda r: r["inputs"].update(skills=[{"id": "x", "role": "treatment"}]))
case("T14-kind-route", "arm.kind placebo -> single-skill (route stays floor)", lambda r: r["arm"].update(kind="single-skill", placeboVariant=None, isPlacebo=False))
case("T15-secret", "a token-shaped string inserted into notes", lambda r: r["notes"].append("sk-ant-oat01-" + "A" * 40))

out = os.path.join(res, "tamper-results.json")
open(out, "w").write(json.dumps(cases, indent=2) + "\n")
for c in cases:
    print(f'{c["case"]:32} detected={c["detected"]!s:5}  {c["edit"]}')

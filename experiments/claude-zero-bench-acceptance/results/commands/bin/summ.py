"""Summarise a claude-zero-bench receipt (+ its stream): usage python3 -I summ.py <receipt> [--result] [--tools]"""
import json, re, sys

rp = sys.argv[1]
r = json.load(open(rp))
inv = r.get("inventory") or {}
obs = inv.get("observed") or {}
print("receipt", r.get("receiptId"), "cmd", r.get("command"), "kind", r["arm"].get("kind"), "route", r["arm"].get("route"))
print(" status", r["execution"]["status"], "refusal", r["execution"].get("refusal"), "class", r.get("evidenceClass"))
print(" harness", r["harness"].get("version"), (r["harness"].get("binarySha256") or "")[:12], "identity", (r["harness"].get("identity") or {}).get("verified"), (r["harness"].get("identity") or {}).get("reason"))
print(" auth", (r.get("auth") or {}).get("source"), (r.get("auth") or {}).get("operatorConfigDirSource"), "residue", (r.get("auth") or {}).get("credentialResidue"))
print(" inventory", inv.get("verdict"), "mismatches", inv.get("mismatches"))
if obs:
    print("  tools", obs.get("tools"))
    print("  skills", obs.get("skills"))
    print("  plugins", [p.get("name") for p in obs.get("plugins", [])])
    print("  mcp", obs.get("mcpServers"), "agents", obs.get("agents"))
    sc = obs.get("slashCommands") or []
    print("  slashCommands", len(sc), sc)
    print("  model", obs.get("model"), "perm", obs.get("permissionMode"), "version", obs.get("claudeCodeVersion"))
print(" residuals", [f"{x['kind']}:{x['name']}" for x in inv.get("allowlistedResiduals", [])])
iso = r.get("isolation") or {}
conf = iso.get("confinement") or {}
print(" confinement", conf.get("verdict"), "selftest", {p["id"]: p["observed"] for p in conf.get("selftest", [])})
print(" contamination", iso.get("contamination"))
print(" network observed", (iso.get("network") or {}).get("observed"))
print(" checks", {c["id"]: c["status"] for c in iso.get("checks", [])})
print(" b5", (r.get("b5") or {}).get("status"))
print(" accountDelivered", r["harness"].get("accountDelivered"))
print(" contrast key", (r.get("contrast") or {}).get("keySha256"))
print(" seal", (r.get("seal") or {}).get("sealSha256", (r.get("seal") or {}).get("status")))
res = (r.get("execution") or {}).get("result")
if res:
    print(" result", {k: res.get(k) for k in ("subtype", "isError", "numTurns", "permissionDenials")}, "usage", res.get("usage"))
if "--result" in sys.argv or "--tools" in sys.argv:
    sp = (r.get("artifacts") or {}).get("stream") or {}
    path = sp.get("path")
    if path:
        for line in open(path, encoding="utf-8", errors="replace"):
            try:
                e = json.loads(line)
            except Exception:
                continue
            if "--tools" in sys.argv and e.get("type") in ("assistant", "user"):
                for c in (e.get("message") or {}).get("content") or []:
                    if isinstance(c, dict) and c.get("type") == "tool_use":
                        print("  TOOL_USE", json.dumps(c.get("input"))[:400])
                    if isinstance(c, dict) and c.get("type") == "tool_result":
                        t = c.get("content")
                        t = t if isinstance(t, str) else json.dumps(t)
                        print("  TOOL_RESULT", t[:3000])
            if e.get("type") == "result" and "--result" in sys.argv:
                txt = str(e.get("result"))
                txt = re.sub(r"sk-ant-[A-Za-z0-9_\-]+", "<REDACTED>", txt)
                print("  RESULT_TEXT:\n" + txt)

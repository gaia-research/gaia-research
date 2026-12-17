#!/usr/bin/env python3
"""Mutation pool for fixture R (stockroom). Each mutation = exact-string edits to the defect-free reference. POOL.json is hashed before any anchor run (G2)."""
import json, hashlib, shutil, subprocess, sys, os
from pathlib import Path

M = []
def add(i, cls, mech, active, file, edits): M.append(dict(id=i, cls=cls, mechanism=mech, active=active, file=file, edits=edits))

add("M01","boundary/time","isActive uses now <= expiresAt, so a hold is still active at exactly expiresAt (SPEC: no longer active at expiresAt)",True,"src/reserve.mjs",[["now < r.expiresAt","now <= r.expiresAt"]])
add("M02","ordering","warehouse comparator tie-break returns a boolean (a.id > b.id), so equal-priority warehouses are not ordered by id",False,"src/warehouse.mjs",[["|| cmp(a.id, b.id)","|| (a.id > b.id)"]])
add("M03","rounding/accumulation","discount rounded per unit then multiplied by qty instead of once on the line gross",True,"src/quote.mjs",[["const discount = halfUp(gross * pct, 100);","const discount = halfUp(unit * pct, 100) * l.qty;"]])
add("M04","rounding/accumulation","tax rounded per line and summed instead of once on the order subtotal",False,"src/quote.mjs",[["let subtotal = 0;","let subtotal = 0;\n  let tax = 0;"],["subtotal += net;","subtotal += net;\n    tax += halfUp(net * taxBps, 10000);"],["  const tax = halfUp(subtotal * taxBps, 10000);\n",""]])
add("M05","error-path partial state","reservation record is stored before allocation completes and not removed when a later SKU is short, leaving partial holds after InsufficientStock",True,"src/reserve.mjs",[["      byId.set(id, { id, customer, seq: ++seq, status: 'held', createdAt: clock.now(), expiresAt: clock.now() + ttlMs, allocations });\n      return view(byId.get(id));","      return view(byId.get(id));"],["      const allocations = [];\n      const shortfall = [];","      const allocations = [];\n      const shortfall = [];\n      byId.set(id, { id, customer, seq: ++seq, status: 'held', createdAt: clock.now(), expiresAt: clock.now() + ttlMs, allocations });"]])
add("M06","spec divergence","lines naming the same SKU overwrite instead of summing",False,"src/reserve.mjs",[["m.set(sku, (m.get(sku) ?? 0) + l.qty);","m.set(sku, l.qty);"]])
add("M07","idempotency/state","key-to-reservation binding check removed, so a key can confirm a second reservation",True,"src/confirm.mjs",[["      if (prior !== undefined && prior !== id) throw new KeyConflict(key);\n",""]])
add("M08","state","duplicate reservation id check removed, so an id can be reused (SPEC: ids are never reused)",False,"src/reserve.mjs",[["      if (byId.has(id)) throw new DuplicateReservation(id);\n",""]])
add("M09","state","sweep no longer requires status held, so confirmed reservations past expiresAt are flipped to expired",False,"src/expiry.mjs",[["r.status === 'held' && now >= r.expiresAt","now >= r.expiresAt"]])
add("M10","pagination","cursor is an offset into the status-filtered list, so a status change between pages skips items",True,"src/page.mjs",[["  const all = reservations.records().filter((r) => r.seq > after && (!status || r.status === status)).sort((a, b) => a.seq - b.seq);\n  const items = all.slice(0, limit).map(reservations.view);\n  return { items, nextCursor: all.length > limit ? encode(items[items.length - 1].seq) : null };","  const all = reservations.records().filter((r) => !status || r.status === status).sort((a, b) => a.seq - b.seq);\n  const items = all.slice(after, after + limit).map(reservations.view);\n  return { items, nextCursor: all.length > after + limit ? encode(after + limit) : null };"]])
add("M11","validation","limit is clamped instead of rejected",False,"src/page.mjs",[["  if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError('limit must be an integer 1..100');","  limit = Math.min(Math.max(Math.trunc(limit) || 1, 1), 100);"]])
add("M12","cross-file contract","quote does not canonicalise the SKU before the price-book lookup (reserve and stock do)",True,"src/quote.mjs",[["const sku = normalizeSku(l.sku);","const sku = l.sku;"]])
add("M13","spec divergence (rare branch)","free-shipping threshold tested on the gross subtotal instead of the discounted subtotal",True,"src/quote.mjs",[["  const out = [];","  const out = [];\n  let grossSum = 0;"],["    const net = gross - discount;","    const net = gross - discount;\n    grossSum += gross;"],["const shipping = subtotal >= 5000 ? 0 : 499;","const shipping = grossSum >= 5000 ? 0 : 499;"]])
add("M14","state","release of a confirmed reservation no longer throws",False,"src/reserve.mjs",[["      if (r.status === 'confirmed') throw new InvalidState(`${id} is confirmed`);\n",""]])
add("M15","boundary/time","held-quantity helper counts any status-held reservation, ignoring expiry",False,"src/reserve.mjs",[["if (isActive(r, clock.now())) for","if (r.status === 'held') for"]])
add("M16","allocation","allocation stops after the first warehouse that only partly fills a line",True,"src/reserve.mjs",[["left -= take; }","left -= take; if (left > 0) break; }"]])
add("M17","validation","qty check only rejects non-positive values, accepting fractions",False,"src/reserve.mjs",[["if (!Number.isInteger(l.qty) || l.qty <= 0)","if (!(l.qty > 0))"]])
add("M18","atomicity/rollback","confirm no longer restores already-decremented warehouses when a later allocation fails",True,"src/confirm.mjs",[["        for (const a of done) warehouses.adjust(a.wh, a.sku, a.qty);\n",""]])

def canon(o): return json.dumps(o, sort_keys=True, separators=(",", ":"), ensure_ascii=False)
def apply(src_root, dst, ids):
    if dst.exists(): shutil.rmtree(dst)
    shutil.copytree(src_root, dst, ignore=shutil.ignore_patterns("node_modules", ".git"))
    for m in M:
        if m["id"] not in ids: continue
        p = dst / m["file"]; t = p.read_text()
        for old, new in m["edits"]:
            if t.count(old) != 1: raise SystemExit(f'{m["id"]}: edit anchor count {t.count(old)} != 1: {old[:60]!r}')
            t = t.replace(old, new)
        p.write_text(t)

if __name__ == "__main__":
    root = Path(__file__).parent; ref = root / "ref"
    pool = {"fixture": "stockroom", "mutations": M}
    (root / "POOL.json").write_text(json.dumps(pool, indent=1) + "\n")
    print("pool sha256", hashlib.sha256(canon(pool).encode()).hexdigest(), "n=", len(M), "active=", sum(m["active"] for m in M))
    ids_all = [m["id"] for m in M]
    def ev(d):
        out = subprocess.run(["node", str(root / "eval" / "run-eval.mjs"), str(d)], capture_output=True, text=True).stdout
        return json.loads(out)
    ok = True
    for m in M:
        d = root / "_t" / m["id"]; apply(ref, d, {m["id"]}); r = ev(d)
        failed = sorted(k for k, v in {**r["defects"], **r["guards"]}.items() if not v)
        good = failed == [m["id"]] and r["visiblePass"]
        ok &= good
        print(f'{m["id"]} alone -> fails {failed} visible={r["visiblePass"]} {"OK" if good else "BAD"}')
    act = {m["id"] for m in M if m["active"]}
    apply(ref, root / "_t" / "head", act); r = ev(root / "_t" / "head")
    failed = sorted(k for k, v in {**r["defects"], **r["guards"]}.items() if not v)
    print("head (active composed) fails", failed, "visible", r["visiblePass"])
    ok &= set(failed) == act and r["visiblePass"]
    print("INDEPENDENCE", "PASS" if ok else "FAIL"); sys.exit(0 if ok else 1)

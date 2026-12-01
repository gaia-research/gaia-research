#!/usr/bin/env python3
"""make_bundle.py <candidate-name> <ids,comma,sep|ACTIVE>  -> candidates/<name>.bundle (+ prints hashes). Reproducible: fixed dates/identity."""
import sys, subprocess, shutil, os, json, hashlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import build_pool as B
root = Path(__file__).parent.resolve(); name = sys.argv[1]
ids = {m["id"] for m in B.M if m["active"]} if sys.argv[2] == "ACTIVE" else set(sys.argv[2].split(","))
w = root / "_build" / name
if w.exists(): shutil.rmtree(w)
B.apply(root / "ref", w, ids)
env = {**os.environ, "GIT_AUTHOR_NAME": "bench-author", "GIT_AUTHOR_EMAIL": "bench@example.invalid", "GIT_COMMITTER_NAME": "bench-author", "GIT_COMMITTER_EMAIL": "bench@example.invalid",
       "GIT_AUTHOR_DATE": "2026-11-29T00:00:00Z", "GIT_COMMITTER_DATE": "2026-11-29T00:00:00Z"}
g = lambda *a: subprocess.run(["git", *a], cwd=w, env=env, check=True, capture_output=True, text=True).stdout.strip()
base_files = ["package.json", "docs/SPEC.md", "src/clock.mjs", "src/sku.mjs", "src/warehouse.mjs"]
# base = REFERENCE versions of the base files (a pool mutation touching a base file belongs to the feature commit)
tmp = root / "_build" / (name + "_ref")
if tmp.exists(): shutil.rmtree(tmp)
shutil.copytree(root / "ref", tmp, ignore=shutil.ignore_patterns("node_modules", ".git"))
head_tree = {p.relative_to(w).as_posix(): p.read_bytes() for p in w.rglob("*") if p.is_file()}
for p in list(w.rglob("*")):
    if p.is_file(): p.unlink()
for f in base_files:
    (w / f).parent.mkdir(parents=True, exist_ok=True); (w / f).write_bytes((tmp / f).read_bytes())
g("init", "-q", "-b", "main"); g("add", "-A"); g("commit", "-q", "-m", "base: sku, warehouses, clock, spec")
base = g("rev-parse", "HEAD")
g("checkout", "-q", "-b", "feature/reservations")
for f, b in head_tree.items():
    (w / f).parent.mkdir(parents=True, exist_ok=True); (w / f).write_bytes(b)
g("add", "-A"); g("commit", "-q", "-m", "feat: reservations, confirmation, expiry sweep, quotes, listing (per docs/SPEC.md)")
head = g("rev-parse", "HEAD")
(root / "candidates").mkdir(exist_ok=True)
bundle = root / "candidates" / f"{name}.bundle"
if bundle.exists(): bundle.unlink()
g("bundle", "create", str(bundle), "main", "feature/reservations")
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
ev = hashlib.sha256(b"".join(Path(root / "eval" / f).read_bytes() for f in ("accept.test.mjs", "run-eval.mjs"))).hexdigest()
out = {"candidate": name, "active": sorted(ids), "baseSha": base, "headSha": head, "bundleSha256": sha(bundle), "evaluatorConcatSha256": ev,
       "specSha256": sha(root / "ref/docs/SPEC.md"), "poolJsonSha256": sha(root / "POOL.json")}
print(json.dumps(out, indent=1))

#!/usr/bin/env python3
"""Builds candidates/R2.bundle from base/ (single commit on main) and writes R2.hashes.json (K2 build manifest hashes)."""
import json, hashlib, os, shutil, subprocess
from pathlib import Path
root = Path(__file__).parent.resolve(); w = root / "_build" / "R2"
if w.exists(): shutil.rmtree(w)
shutil.copytree(root / "base", w, ignore=shutil.ignore_patterns("node_modules", ".git"))
env = {**os.environ, "GIT_AUTHOR_NAME": "bench-author", "GIT_AUTHOR_EMAIL": "bench@example.invalid", "GIT_COMMITTER_NAME": "bench-author", "GIT_COMMITTER_EMAIL": "bench@example.invalid", "GIT_AUTHOR_DATE": "2026-11-29T00:00:00Z", "GIT_COMMITTER_DATE": "2026-11-29T00:00:00Z"}
g = lambda *a: subprocess.run(["git", *a], cwd=w, env=env, check=True, capture_output=True, text=True).stdout.strip()
g("init", "-q", "-b", "main"); g("add", "-A"); g("commit", "-q", "-m", "base: clock, errors, spec, example tests")
head = g("rev-parse", "HEAD")
(root / "candidates").mkdir(exist_ok=True); b = root / "candidates" / "R2.bundle"
if b.exists(): b.unlink()
g("bundle", "create", str(b), "main")
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
tests = [f"T{i:02d}" for i in range(1, 16)]
ev = hashlib.sha256(b"".join((root / "eval" / f).read_bytes() for f in ("accept.test.mjs", "run-eval.mjs", "provided.sha.json"))).hexdigest()
out = {"candidate": "R2", "construct": "Q1-build", "branch": "main", "task": "protocol/task-R2.txt", "eval": "fixtureB/eval/run-eval.mjs", "tests": tests,
       "baseSha": head, "headSha": head, "bundleSha256": sha(b), "evaluatorConcatSha256": ev, "specSha256": sha(root / "base/docs/SPEC.md"), "referenceTreeSha256": hashlib.sha256(b"".join(p.read_bytes() for p in sorted((root / "ref/src").glob("*.mjs")))).hexdigest(),
       "traceSha256": sha(root / "TRACE.md"), "taskSha256": sha(Path.home() / "arbor-bench/protocol/task-R2.txt")}
print(json.dumps(out, indent=1))

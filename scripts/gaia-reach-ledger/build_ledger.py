#!/usr/bin/env python3
"""Build the Gaia Reach BM25F claim ledger (content/reports/gaia-reach-bm25f/ledger.json).

Reads the pinned manuscript checkout read-only and, for every claim, (1) asserts
the quoted wording occurs verbatim in the built manuscript text and (2) re-derives
each number from results/m6/m6_analysis.json or reports/m5/paper/data/report_data.json
with its own arithmetic (not the manuscript's build code).

  python3 -I build_ledger.py --repo <manuscript checkout> --out <ledger.json>
Exits non-zero if any claim marked VERIFIED fails a check or its wording is missing.
"""
import argparse, hashlib, html, json, os, re, subprocess, sys

ap = argparse.ArgumentParser()
ap.add_argument("--repo", required=True)
ap.add_argument("--out", required=True)
ARGS = ap.parse_args()
R = ARGS.repo
git = lambda *x: subprocess.check_output(["git", "-C", R, *x], text=True).strip()
COMMIT = git("rev-parse", "HEAD")
PAPER = "reports/m6/paper/cs239-m6-final-paper.html"
AN = "results/m6/m6_analysis.json"
RD = "reports/m5/paper/data/report_data.json"
M = json.load(open(os.path.join(R, AN)))
D = json.load(open(os.path.join(R, RD)))
sha = lambda p: hashlib.sha256(open(os.path.join(R, p), "rb").read()).hexdigest()

s = open(os.path.join(R, PAPER), encoding="utf-8").read()
s = re.sub(r"<(script|style)[\s\S]*?</\1>", "", s)
s = re.sub(r"<svg[\s\S]*?</svg>", " ", s)
s = re.sub(r"</(p|h\d|tr|li|div|figcaption|table|section|t[dh])>", " | ", s)
s = re.sub(r"<[^>]+>", "", s)
TEXT = re.sub(r"\s+", " ", html.unescape(s))
norm = lambda t: re.sub(r"\s+", " ", t)

FB = M["winner_views"]["fb_preassembled"]
FS = M["winner_views"]["fs_concurrent_agents"]
H = M["hypotheses"]
checks_failed = []


def close(obs, exp, dp):
    return abs(obs - exp) <= 0.5 * 10 ** (-dp) + 1e-9


def num(label, obs, exp, dp=2):
    return {"check": label, "observed": round(obs, dp + 2), "stated": exp, "pass": close(obs, exp, dp)}


def eq(label, obs, exp):
    return {"check": label, "observed": obs, "stated": exp, "pass": obs == exp}


def cell(rows, **kw):
    out = [c for c in rows if all(c.get(k) == v for k, v in kw.items())]
    assert out, kw
    return out[0]


def sp(c, g):
    return c["cpu_relative_speedups"][g]["median_mid"]


claims = []


def claim(cid, group, wording, location, source, checks, status="VERIFIED", caveat="", method=None):
    w = norm(wording)
    present = w in TEXT
    if not present:
        checks_failed.append(f"{cid}: wording not found")
    ok = all(c["pass"] for c in checks) if checks else None
    if status == "VERIFIED" and (not ok or not present):
        checks_failed.append(f"{cid}: verified claim failed")
    claims.append({
        "id": cid, "group": group, "wording": w, "wording_in_manuscript": present,
        "location": location, "source": source, "method": method, "checks": checks,
        "status": status, "caveat": caveat,
    })


S_AN = f"{AN} @ {COMMIT[:7]}"
S_RD = f"{RD} @ {COMMIT[:7]}"
FB_ = "winner_views.fb_preassembled"
FS_ = "winner_views.fs_concurrent_agents"

# ---- execution record
jobs = M["inventory"]["jobs"]
claim("GR-001", "Execution record",
      "All 23 registered jobs passed their gates.", "Section 9.3", S_AN,
      [eq("loaded_jobs", len(M["loaded_jobs"]), 23), eq("pending_jobs", len(M["pending_jobs"]), 0),
       eq("every sub-job verdict is PASS", all(x["verdict"] == "PASS" for j in jobs.values() for x in j["subjobs"]), True)],
      method="Counted loaded jobs and read the PASS verdict of every sub-job in inventory.jobs.")
sp_ = M["spend"]["totals"]
claim("GR-002", "Execution record",
      "The scheduler accounting has 41 rows, 9 of them superseded (eight attempts and one submission that was lost before it started), for 11.13 GPU-hours and 48.09 CPU-hours.",
      "Section 9.3", S_AN,
      [eq("attempts_count", sp_["attempts_count"], 41), eq("superseded_count", sp_["superseded_count"], 9),
       num("total_gpu_h", sp_["total_gpu_h"], 11.13), num("total_cpu_h", sp_["total_cpu_h"], 48.09)],
      caveat="The parenthetical on the nature of the nine superseded rows is not in the analysis file and was not re-derived.",
      method="Read spend.totals.")
reps = sum(j.get("replacements", 0) for j in jobs.values())
rr = [j["replacement_rate"] for j in jobs.values() if j.get("replacement_rate") is not None and j["fs_records"]]
claim("GR-003", "Execution record",
      "The service jobs made 367 replacement runs, between 2.0% and 11.3% of a job's runs, below the 15% at which a job would have been labelled contention-affected.",
      "Section 9.3", S_AN,
      [eq("sum of replacements", reps, 367), num("lowest replacement rate (%)", min(rr) * 100, 2.0, 1), num("highest replacement rate (%)", max(rr) * 100, 11.3, 1),
       eq("no job contention-affected", any(j.get("contention_affected") for j in jobs.values()), False)],
      method="Summed inventory.jobs[*].replacements and took the min and max replacement_rate over service jobs.")
claim("GR-004", "Hypotheses",
      "Table 14 gives the fifteen registered tests: 3 supported, 3 falsified and 9 unresolved.", "Section 9.4, Table 14", S_AN,
      [eq("hypotheses", len(H), 15)] + [eq(f"plan_outcome={o}", sum(1 for h in H.values() if h["plan_outcome"] == o), n) for o, n in (("supported", 3), ("falsified", 3), ("unresolved", 9))],
      method="Counted hypotheses[*].plan_outcome.")

# ---- batches
cnt = lambda rows, cls, m=None: sum(1 for c in rows if c["class"] == cls and (m is None or c["M"] == m))
claim("GR-010", "Pre-assembled batches (stage M6)",
      "Of the 41 batch cells, 12 have the CPU as winner, 4 have three GPUs as winner, 6 are tied sets and 19 are unresolved.",
      "Section 9.5", S_AN + f" ({FB_})",
      [eq("cells", len(FB), 41), eq("CPU winner", cnt(FB, "winner", ["CPU"]), 12), eq("G3 winner", cnt(FB, "winner", ["G3"]), 4),
       eq("tied sets", cnt(FB, "tied_set"), 6), eq("unresolved", cnt(FB, "unresolved"), 19)],
      method="Counted class and winner set M over the cells.")
a = cell(FB, job="BA1c", N=10000, qset="stream1024", B=1024, view="E")
b = cell(FB, job="BB1a", N=10000, qset="stream1024", B=1024, view="E")
claim("GR-011", "Pre-assembled batches (stage M6)",
      "At 10,000 records and 1,024 queries per batch three GPUs are the only winner, at 4.30 times the CPU (interval ends 4.07 to 4.49 over five rounds; 4.28 in a second job) against 2.43 for one GPU.",
      "Section 9.5", S_AN + f" ({FB_}, jobs BA1c and BB1a)",
      [eq("winner set", a["M"], ["G3"]), num("G3/CPU median", sp(a, "G3"), 4.30), num("interval low", a["cpu_relative_speedups"]["G3"]["min_lo"], 4.07),
       num("interval high", a["cpu_relative_speedups"]["G3"]["max_hi"], 4.49), num("G3/CPU in second job", sp(b, "G3"), 4.28), num("G1/CPU", sp(a, "G1"), 2.43)],
      caveat="Scoped to the mixed query stream at six host threads per contender (view E).")
claim("GR-012", "Pre-assembled batches (stage M6)",
      "three GPUs are the only winner at 1,024 queries per batch at 10,000 records, at 4.30 times the CPU's throughput and 1.76 times one GPU's;",
      "Abstract", S_AN, [num("G3/G1 scaling median", a["g1_relative_scaling"]["G3"]["scaling_median"], 1.76)],
      caveat="Scoped to the mixed query stream at six host threads per contender.")
d = cell(FB, job="BX", N=10000, qset="stream1024", B=1024, view="D")
claim("GR-013", "Pre-assembled batches (stage M6)",
      "With every contender at its selected host configuration (view D, Table 38) three GPUs still win, at 3.17 times a ten-thread CPU.",
      "Section 9.5", S_AN + f" ({FB_}, job BX, view D)",
      [eq("winner set", d["M"], ["G3"]), num("G3/CPU", sp(d, "G3"), 3.17)],
      caveat="The manuscript states that the 4.30 and 3.17 figures come from different jobs with a different configuration of every contender and are not a measured effect of the thread count.")
c16 = cell(FB, job="BA1a", N=10000, qset="stream1024", B=16, view="E")
claim("GR-014", "Pre-assembled batches (stage M6)",
      "At 10,000 records the CPU wins at 16 queries per batch, where every GPU contender reaches only 0.53 to 0.62 of its throughput.",
      "Section 9.5", S_AN, [eq("winner set", c16["M"], ["CPU"]), num("lowest GPU/CPU", min(sp(c16, g) for g in ("G1", "G2", "G3")), 0.53),
                           num("highest GPU/CPU", max(sp(c16, g) for g in ("G1", "G2", "G3")), 0.62)])
n1k = cell(FB, job="BA2a", N=1000, qset="stream1024", B=1024, view="E")
claim("GR-015", "Pre-assembled batches (stage M6)",
      "At 1,000 records and 1,024 queries per batch two and three GPUs beat the CPU (1.28 and 1.43) while one GPU does not (0.94, unresolved)",
      "Section 9.5", S_AN, [num("G2/CPU", sp(n1k, "G2"), 1.28), num("G3/CPU", sp(n1k, "G3"), 1.43), num("G1/CPU", sp(n1k, "G1"), 0.94),
                           eq("G1 verdict", n1k["cpu_relative_speedups"]["G1"]["verdict"], "unresolved")])
cls = {q: sp(cell(FB, job="BB1a", N=10000, qset=q, B=1024, view="E"), "G1") for q in ("homQ4", "homQ2", "homQ1", "homQ3")}
claim("GR-016", "Pre-assembled batches (stage M6)",
      "the ratio of one GPU to the CPU is 3.57 for long queries, 2.03 for a skill named within the query, 0.91 for whole-query exact matches and 0.30 for short fuzzy queries.",
      "Section 9.5", S_AN + " (job BB1a)",
      [num("homQ4 long", cls["homQ4"], 3.57), num("homQ2 named", cls["homQ2"], 2.03), num("homQ1 exact", cls["homQ1"], 0.91), num("homQ3 short fuzzy", cls["homQ3"], 0.30)],
      caveat="Throughput ratio at 10,000 records and 1,024 queries per batch, six host threads per contender.")
claim("GR-017", "Pre-assembled batches (stage M6)",
      "three GPUs give 1.15 times one GPU at 16 queries per batch and 1.76 times at 1,024, an efficiency per device of 0.38 rising to 0.59.",
      "Section 9.5", S_AN,
      [num("G3/G1 at B=16", c16["g1_relative_scaling"]["G3"]["scaling_median"], 1.15), num("G3/G1 at B=1,024", a["g1_relative_scaling"]["G3"]["scaling_median"], 1.76),
       num("efficiency at B=16", c16["g1_relative_scaling"]["G3"]["efficiency_median"], 0.38), num("efficiency at B=1,024 (1.76/3)", a["g1_relative_scaling"]["G3"]["scaling_median"] / 3, 0.59)])
e = [c for c in FB if c["view"] == "E" and c["cpu_relative_speedups"].get("G1")]
wins = [c for c in e if c["cpu_relative_speedups"]["G1"]["verdict"] == "win"]
losses = [c for c in e if c["cpu_relative_speedups"]["G1"]["verdict"] == "loss" and "G3" in c["g1_relative_scaling"]]
claim("GR-018", "When one GPU overtakes the CPU",
      "One GPU by itself overtakes the six-thread CPU in 5 of 36 batch cells, all with 256 or 1,024 queries per batch at 1,000 or 10,000 records, and three GPUs then add a further 1.29 to 1.85 times;",
      "Abstract; Section 9.7, Table 15", S_AN + f" ({FB_}, view E)",
      [eq("cells with G1/CPU", len(e), 36), eq("G1 wins", len(wins), 5), eq("all wins have B in {256,1024}", all(c["B"] in (256, 1024) for c in wins), True),
       eq("all wins at N in {1000,10000}", all(c["N"] in (1000, 10000) for c in wins), True),
       num("lowest G3/G1 over wins", min(c["g1_relative_scaling"]["G3"]["scaling_median"] for c in wins), 1.29),
       num("highest G3/G1 over wins", max(c["g1_relative_scaling"]["G3"]["scaling_median"] for c in wins), 1.85)])
claim("GR-019", "When one GPU overtakes the CPU",
      "where the CPU beats one GPU, three GPUs add 1.07 to 1.46 times and in no such cell beat the CPU.",
      "Abstract; Section 9.7", S_AN + f" ({FB_}, view E)",
      [num("lowest G3/G1 over CPU-wins", min(c["g1_relative_scaling"]["G3"]["scaling_median"] for c in losses), 1.07),
       num("highest G3/G1 over CPU-wins", max(c["g1_relative_scaling"]["G3"]["scaling_median"] for c in losses), 1.46),
       eq("cells where G1 loses and G3 beats the CPU", sum(1 for c in e if c["cpu_relative_speedups"]["G1"]["verdict"] == "loss" and c["cpu_relative_speedups"].get("G3", {}).get("verdict") == "win"), 0)],
      caveat="Nine cells in which one GPU loses to the CPU had a three-GPU contender measured; the statement is about those cells only.")

# ---- service
claim("GR-020", "Concurrent agents, service (stage M6)",
      "Of the 192 service cells, the CPU is the winner in 134, of which 23 are replacement-dependent and so carry no support; a GPU contender is the winner in 1; one cell is a tied set of two GPU contenders; and 56 are unresolved",
      "Section 9.6", S_AN + f" ({FS_})",
      [eq("cells", len(FS), 192), eq("CPU winner", cnt(FS, "winner", ["CPU"]), 134),
       eq("replacement-dependent CPU wins", sum(1 for c in FS if c["class"] == "winner" and c["M"] == ["CPU"] and c["replacement_dependent"]), 23),
       eq("G1 winner", cnt(FS, "winner", ["G1"]), 1), eq("tied set", cnt(FS, "tied_set"), 1), eq("unresolved", cnt(FS, "unresolved"), 56)])
g128 = cell(FS, N=10000, qset="homQ4", regime="sustained", A=128, view="E")
g64 = cell(FS, N=10000, qset="homQ4", regime="sustained", A=64, view="E")
h8 = cell(FS, N=10000, qset="homQ4", regime="sustained", A=128, view="H8")
claim("GR-021", "Concurrent agents, service (stage M6)",
      "the best GPU arm beats it at 64 clients (1.54 times with six host threads, in a cell with no single winner among the GPU contenders) and at 128 (2.33 times with six host threads, where two and three GPUs tie; 1.52 times for one GPU with eight threads, the only service cell with a single GPU winner).",
      "Section 9.6", S_AN + f" ({FS_}, long queries, sustained load)",
      [num("A=64 best GPU/CPU (G3)", g64["cpu_relative_speedups"]["G3"]["median_ratio"], 1.54), num("A=128 G3/CPU", g128["cpu_relative_speedups"]["G3"]["median_ratio"], 2.33),
       eq("A=128 winner set (six threads)", g128["M"], ["G2", "G3"]), num("A=128 G1/CPU at eight host threads", h8["cpu_relative_speedups"]["G1"]["median_ratio"], 1.52),
       eq("A=128 H8 winner set", h8["M"], ["G1"])],
      caveat="Long queries only, 10,000 records, sustained load; the manuscript reports the CPU pool winning at 1, 2 and 4 clients for this class.")
P = M["pairwise_verdicts"]["fs_policy_contrasts"]
cn = lambda reg, v: sum(1 for r in P if r["regime"] == reg and r["with_replacement"]["verdict"] == v)
claim("GR-022", "Concurrent agents, service (stage M6)",
      "Under sustained load, full batches win 66 of 120 contrasts with greedy dispatch on the same GPU arm (2 of them only with a replacement run), tie 33 (8), lose 1 and 20 are unresolved;",
      "Section 9.6", S_AN + " (pairwise_verdicts.fs_policy_contrasts)",
      [eq("contrasts", sum(1 for r in P if r["regime"] == "sustained"), 120), eq("win", cn("sustained", "win"), 66), eq("tie", cn("sustained", "tie"), 33),
       eq("loss", cn("sustained", "loss"), 1), eq("unresolved", cn("sustained", "unresolved"), 20)],
      caveat="The 'only with a replacement run' counts (2 and 8) were not re-derived here.")
pol = [r["with_replacement"]["median_ratio"] for r in P if r["regime"] == "sustained" and r["A"] >= 32 and r["N"] == 10000 and r["cand"] == "G1-full" and r["ref"] == "G1-greedy"]
claim("GR-023", "Concurrent agents, service (stage M6)",
      "on one GPU with eight host threads at 32 or more clients the gain is 1.33 to 1.77 times for the mixed, long and short streams alike, which falsifies H6.7",
      "Section 9.6, Table 50", S_AN + " (pairwise_verdicts.fs_policy_contrasts, G1-full against G1-greedy)",
      [eq("contrasts", len(pol), 9), num("lowest", min(pol), 1.33), num("highest", max(pol), 1.77), eq("H6.7 plan_outcome", H["H6.7"]["plan_outcome"], "falsified")],
      caveat="The reduction to the eight-host-thread arm rests on the arm naming (G1-full, G1-greedy) in the analysis file; the manuscript text names the thread count.")
fs_e = [c for c in FS if c["cpu_relative_speedups"].get("G1")]
claim("GR-024", "Concurrent agents, service (stage M6)",
      "One GPU by itself overtakes the CPU only where a launch carries much scoring work, in 5 of 36 batch cells and 3 of 192 service cells;",
      "Section 11 (Conclusions)", S_AN + f" ({FS_})",
      [eq("service cells with G1/CPU", len(fs_e), 192), eq("G1 wins", sum(1 for c in fs_e if c["cpu_relative_speedups"]["G1"]["verdict_with_repl"] == "win"), 3),
       eq("every win is long queries at 64 or 128 clients, sustained", all(c["qset"] == "homQ4" and c["regime"] == "sustained" and c["A"] in (64, 128) for c in fs_e if c["cpu_relative_speedups"]["G1"]["verdict_with_repl"] == "win"), True)])

# ---- hypotheses and mechanism
h2 = [cell(FB, job=j, N=n, qset="stream1024", B=16, view="E")["g1_relative_scaling"]["G3"]["scaling_rounds"] for j, n in (("BA2a", 1000), ("BA2a", 300))] if False else None
claim("GR-030", "Hypotheses",
      "H6.2 expected a third GPU to cost more than it gives when there is little work: at 16 queries per batch on the two smaller registries, three GPUs were instead 1.14 to 1.18 times as fast as one in every round.",
      "Section 9.4", S_AN + " (hypotheses.H6.2)",
      [eq("H6.2 plan_outcome", H["H6.2"]["plan_outcome"], "falsified"),
       eq("detail range 1.1447..1.1589 (N=1,000) and 1.1714..1.1832 (N=300)", all(x in H["H6.2"]["detail"] for x in ("1.14471", "1.15887", "1.17144", "1.18324")), True)],
      method="Read hypotheses.H6.2.detail (round ranges of the G3/G1 ratio).")
h10 = H["H6.10"]["detail"]
g1h = [float(x) for x in re.findall(r"G1 H10/H6=\[\((\d\.\d+)", h10)] + [float(x) for x in re.findall(r"\), \((1\.\d{10,})", h10.split("G1 H10/H6=")[1])]
claim("GR-031", "Hypotheses",
      "H6.10 expected the GPU pipeline to stop gaining from host threads beyond six: it gained 13% to 14% from ten.",
      "Section 9.4", S_AN + " (hypotheses.H6.10)",
      [eq("H6.10 plan_outcome", H["H6.10"]["plan_outcome"], "falsified"), eq("rounds parsed", len(g1h), 3),
       num("lowest gain (%)", (min(g1h) - 1) * 100, 13, 0), num("highest gain (%)", (max(g1h) - 1) * 100, 14, 0)])
ws = M["mechanisms"]["work_spearman"]
claim("GR-032", "Hypotheses",
      "The class order of the G1/CPU ratio follows the postings scored per non-bypassed query (Spearman ρ ≥ 0.8)",
      "Section 9.4, Table 14", S_AN + " (hypotheses.H6.6)",
      [eq("plan_outcome", H["H6.6"]["plan_outcome"], "supported"), eq("detail carries rho = 0.943", "0.943" in H["H6.6"]["detail"], True)],
      caveat="The correlation is labelled descriptive in the analysis file (four class points).")
l = {x["job"] + str(x["N"]) + str(x["B"]): x for x in M["interactions"]["h63_decomposition"]}
big, small = l["BD1a100001024"], l["BD1b10000256"]
claim("GR-033", "Mechanisms",
      "At 10,000 records and 1,024 queries per batch the lanes alone give 1.50 times and the two extra devices a further 1.17 times; at 256 queries per batch the lanes alone lose and the devices carry the gain",
      "Section 9.9; Abstract", S_AN + " (interactions.h63_decomposition)",
      [num("lane gain at B=1,024", big["g_lane_median"], 1.50), num("device gain at B=1,024", big["g_dev_median"], 1.17),
       eq("lane gain below 1 at B=256", small["g_lane_median"] < 1, True), eq("device gain above 1 at B=256", small["g_dev_median"] > 1, True)],
      caveat="Labelled descriptive (compound host-lane decomposition); H6.3 itself is unresolved.")
claim("GR-034", "Scope and limits",
      "Every link between a stage M6 service result and the extension is withdrawn;",
      "Section 9.3", S_AN + " (sv2_d47_bridge)",
      [eq("bridge_status begins 'withdrawn'", M["sv2_d47_bridge"]["bridge_status"].startswith("withdrawn"), True), eq("authoritative_bridge_measured", M["sv2_d47_bridge"]["authoritative_bridge_measured"], False)],
      method="Read sv2_d47_bridge.bridge_status. Status 'withdrawn' is the claim: no cross-stage service ratio is published.")

# ---- earlier stages (re-derived from the M5 data file, not the M6 analysis)
br = {(r["B"], r["pairing"]): r for r in D["bracket_k1"] if r["set"] == "stream1024"}
claim("GR-040", "Earlier stages (M2 to M4)",
      "from 0.62 at 32 queries per batch to 1.57 at 256,", "Abstract", S_RD + " (bracket_k1, stream1024, dyn/static, per-batch)",
      [num("B=32", br[(32, "dyn/static")]["per_batch"]["median"], 0.62), num("B=256", br[(256, "dyn/static")]["per_batch"]["median"], 1.57)],
      caveat="Ratio is CPU/GPU latency per batch at 10,000 records for the pairing fixed in advance (CPU dynamic against GPU static host schedule); values above 1 favour the GPU.")
mp = [r for r in D["map_k2a"] if r["N"] in (300, 1000)]
pp = [r["cpu_dyn"]["per_pass"]["median"] for r in mp]
claim("GR-041", "Earlier stages (M2 to M4)",
      "the CPU is faster at 300 and 1,000 records at the three batch sizes tested (CPU/GPU latency ratio 0.20 to 0.77)", "Abstract", S_RD + " (map_k2a, cpu_dyn per-pass)",
      [eq("cells", len(mp), 6), eq("every cpu_dyn verdict is CPU", all(r["cpu_dyn"]["accepted_verdict"] == "CPU" for r in mp), True), num("lowest ratio", min(pp), 0.20), num("highest ratio", max(pp), 0.77)],
      caveat="The range is read on the per-pass metric; on the per-batch metric the lowest value is 0.19.")
sc = {(r["kind"], r["N"]): r for r in D["scaling_k3"]}
claim("GR-042", "Earlier stages (M2 to M4)",
      "At 10,000 records its host-thread efficiency at eight threads is 0.29 against 0.95 for the CPU.", "Abstract", S_RD + " (scaling_k3)",
      [num("GPU pipeline", sc[("gpu", 10000)]["efficiency_H8"], 0.29), num("CPU", sc[("cpu", 10000)]["efficiency_H8"], 0.95)])
claim("GR-043", "Earlier stages (M2 to M4)",
      "A descriptive four-point fit puts a cost of about 0.19 ms on every batch, which dominates small batches.", "Abstract", S_RD + " (reanalysis_fixed_cost)",
      [num("t_fix_ms_per_batch", D["reanalysis_fixed_cost"]["t_fix_ms_per_batch"], 0.19), eq("four points", len(D["reanalysis_fixed_cost"]["points"]), 4)],
      caveat="Labelled in the data file as a descriptive least-squares line through four medians, not an accepted result, with no uncertainty estimate. The clause 'which dominates small batches' is interpretation and was not re-derived.")
mg = {(r["G"], r["B_total"]): r["speedup_vs_1gpu"] for r in D["multigpu_k4_k5"] if r["N"] == 10000 and r["policy"] == "interleaved"}
claim("GR-044", "Earlier stages (M2 to M4)",
      "two or three GPUs give 1.46 to 1.48 and 1.74 to 1.75 times the throughput of one,", "Abstract", S_RD + " (multigpu_k4_k5, interleaved, 960 queries)",
      [num("G=2 low", min(mg[(2, 960)]), 1.46), num("G=2 high", max(mg[(2, 960)]), 1.48), num("G=3 low", min(mg[(3, 960)]), 1.74), num("G=3 high", max(mg[(3, 960)]), 1.75)],
      caveat="Six host threads in total and dispatch windows of 960 queries, as stated; a stage M4 result that is not pooled with stage M6.")
mt = {r[0]: r for r in D["context_tables"]["M2_thread_matched"]["rows"]}
claim("GR-045", "Earlier stages (M2 to M4)",
      "The first comparison of the project gave each side one thread and found the GPU 6.25 times faster at 10,000 records; with eight threads on each side the ratio was 1.60.",
      "Section 1, Table 2", S_RD + " (context_tables.M2_thread_matched)",
      [eq("k=1", mt["1"][3].strip("*"), "6.25×"), eq("k=8", mt["8"][3].strip("*"), "1.60×")],
      caveat="Stage M2 context table, one launch per cell; the manuscript calls the first comparison too favourable to the GPU.")
kn = [r["kernel_ms"] for r in D["reanalysis_stage_identity"]["rows"] if r["N"] == 10000]
claim("GR-046", "Earlier stages (M2 to M4)",
      "At 10,000 records the device stage is a constant 1.24 ms per 1,024 queries whatever the host thread count", "Section 1 (main findings)", S_RD + " (reanalysis_stage_identity)",
      [eq("rows", len(kn), 4), num("lowest kernel_ms", min(kn), 1.24), num("highest kernel_ms", max(kn), 1.24)])

# ---- statements kept as text only, and claims that could not be verified
claim("GR-050", "Scope and limits",
      "Stage M6 is combined with the earlier stages under a sixth condition, which is its own registered non-claim: its timings are never pooled with those of stages M2 to M4 or of the extension.",
      "Appendix B", f"{PAPER} @ {COMMIT[:7]}", [], status="TEXT-ONLY",
      caveat="A scope statement with no number. Quoted as the paper's own rule; it is applied on the site pages by never forming a ratio across stages.")
claim("GR-051", "Scope and limits",
      "Hardware counters were not permitted on the cluster, so occupancy and memory-hierarchy explanations remain theoretical. No universal switching threshold is proposed.",
      "Abstract", f"{PAPER} @ {COMMIT[:7]}", [], status="TEXT-ONLY",
      caveat="A statement of limitation; there is nothing to re-derive. Quoted as written.")
claim("GR-060", "Attribution",
      "Attribution comes from the logs. In the logs, Claude produced about 64% of output tokens, while AI commit trailers split about evenly between Claude and other models.",
      "Appendix I (contribution ledger)", f"{PAPER} @ {COMMIT[:7]}; reports/AI_CONTRIBUTION_LEDGER.md", [], status="UNVERIFIED",
      caveat="Computed from agent session logs that are not part of the pinned checkout. Not re-derived and excluded from every conclusion on the site pages. The attribution statement of the paper is quoted on the research page without these shares.")
claim("GR-061", "Execution record",
      "The 5 ms guard of the full-batch policy fired in one attempt of a registered job and in the corrective job, after client-generator threads lagged for a reason that was not established.",
      "Section 9.3", f"{PAPER} @ {COMMIT[:7]}", [], status="UNVERIFIED",
      caveat="The count of guard firings depends on session records that are not in the analysis file; the analysis file carries generator-lag summaries but they were not reconciled to this sentence. Not used in any conclusion.")

# Must be quoted rather than hidden: a claim that fails its check is reported as DISCREPANT, not dropped.
for c in claims:
    if c["status"] == "VERIFIED" and (not c["wording_in_manuscript"] or not all(k["pass"] for k in c["checks"])):
        c["status"] = "DISCREPANT"

out = {
    "schema": "gaia-reach-ledger/v1",
    "pin": {"repository": "https://github.com/gaia-research/gaia-reach-bm25f", "branch": "m6/final-report", "commit": COMMIT,
            "manuscript": PAPER, "manuscript_sha256": sha(PAPER), "analysis": AN, "analysis_sha256": sha(AN), "m5_data": RD, "m5_data_sha256": sha(RD)},
    "status_vocabulary": {
        "VERIFIED": "The quoted wording occurs verbatim in the pinned manuscript and every number in it was re-derived from the raw analysis record by separate arithmetic.",
        "TEXT-ONLY": "A scope or limitation statement with no number to derive. Quoted verbatim; carries no measurement.",
        "UNVERIFIED": "Not re-derived. Excluded from all conclusions on the site.",
        "DISCREPANT": "Re-derivation disagreed with the wording. Excluded until resolved.",
    },
    "reviewer": "Automated re-derivation by scripts/gaia-reach-ledger/build_ledger.py; independent human editorial review pending",
    "claims": claims,
}
json.dump(out, open(ARGS.out, "w"), indent=1, ensure_ascii=False)
from collections import Counter
print(Counter(c["status"] for c in claims))
if checks_failed:
    print("\n".join(checks_failed), file=sys.stderr)
    sys.exit(1)

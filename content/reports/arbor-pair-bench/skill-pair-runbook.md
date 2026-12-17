# Runbook: evaluating any two skills as an Arbor pair

For agents running a controlled skill-pair experiment for Gaia Arbor. Written from the first one
([Sol Loop × Auto Office](sol-loop-x-auto-office.md)); every pitfall below cost a trial. The harness lives in
[`scripts/arbor-pair-bench/`](../../../scripts/arbor-pair-bench/). It is a lab tool, not a product surface.

**Boundaries.** Research and benchmarks live in `gaia-research`. Arbor records live in `gaia-skill-tree`. Skill Heaven consumes both and is not changed by a pair
experiment. An agent may draft Arbor declarations and receipts; an interpretation is a curator act. Nobody merges or deploys from this workflow.

## 0. Before anything: get authority and scope it

- Written authorization for: model/subscription use, quota, which accounts, whether panes go in the user's visible Herdr session, and what may be published about someone else's repo.
- Subscriptions only. No API keys, no pay-as-you-go. Record the auth method you *verified* (CLI banner or login status), not the one you assumed.
- Never press trust, permission or approval prompts the user did not authorize. A folder-trust prompt for a directory you created is fine once the user says so.

## 1. Acquire and pin

1. For each skill: repo, commit, file path, `sha256` of the exact `SKILL.md`, license, version. Check the **registry's pinned link** against what you will run. If they differ, record the gap (it was 1,065 commits for Auto Office).
2. Look the skill up in the registry with an unglobbed search: `find registry -name '<slug>*'`. Do not trust a truncated `ls | head`; one was a false "not in the registry".
3. Install each skill byte-identical (`cmp` it). Put route or personal settings in the trial repo's `CLAUDE.md`, never in the skill.
4. Read each skill's source for: does either call the other, who owns state, review budget, stop rules, what it needs from the harness.

## 2. Preflight (record exact results; claim nothing until demonstrated)

Tools and versions; auth for every runtime; one tiny real call per model route (a trivial call cost about 12k tokens, so budget for it); Herdr version and the pane/agent commands; quota footers (a Codex pane showed "weekly limit: 17% left"; ask the owner before spending it). Answer the compatibility questions in writing: does either invoke the other, can each run unmodified, which auth paths are subscription, can it be reproduced without the owner's custom skills.

## 3. Isolate

- Disposable workspace under one root. One fresh clone of a frozen fixture per trial. Bookkeeping files outside the repo so the agent never sees them in `git status`.
- Scoped config where the tool honors it (`CODEX_HOME`, `OFFICE_*`). **Check that the child processes inherit it**: Auto Office's launcher passes only `OFFICE_*` and `PATH`, so its Codex sessions silently used the real `~/.codex`. Read the child's own environment record.
- Claude: `--setting-sources project --strict-mcp-config`; global `CLAUDE.md` still loads. Scan transcripts for any skill invoked other than the ones under test.
- Deny every route to a provider you were not cleared to use, exactly, not by wildcard (Auto Office listed `agy/gemini-4-neon` as a fallback).
- Panes in the owner's visible Herdr session, one labelled workspace per Office trial. Act only on panes you created.

## 4. Build the instrument, then calibrate it

1. Fixture: a small repo plus a change under review, a spec, **seeded defects with one hidden test each, plus regression guards, decoys and nit/scope bait**. Keep hidden tests out of every arm's reach.
2. Validate: defective branch fixes 0, reference fix fixes all, zero regressions on both. Make guards independent of the seeded defects (one guard failed because it shared state with a defect).
3. **Calibrate with your own placebo first** (same model, same harness, no skill; B2). If the placebo already fixes nearly everything, the fixture has no headroom and defect counts cannot rank arms. Write a ceiling rule before the data: here, two placebo runs must each leave at least 3 defects open. Both fixtures failed it. Then say so; do not keep tuning until a skill looks good.
4. Freeze task text, fixture bundle and evaluator; record their hashes (they become the receipt's `taskSha256`, `fixtureSha256`, `evaluatorSha256`).

## 5. Pre-register

Hypotheses, arms, metrics, adapters, stopping rules, interpretation rules, written and dated before any trial. Amendments are dated and made before the affected data is scored. Verdict words come from a fixed list; "inconclusive" is the default when arms cannot be separated.

## 6. Run: control and treatment

Control = your own placebo; treatments = each skill alone, then the pair in each composition you want to test. Same fixture, same task text, N repeats (one run is smoke evidence, not a result).

Trial hygiene that mattered:
- **Slash commands must be typed, not pasted.** `herdr agent prompt` and a long `send-text` burst arrive as pasted text and never invoke the command. Type the short command alone, then send the request as a normal prompt.
- **A permission allowlist denies compound shell** (`for` loops, `a; b` with an unlisted part, directories outside the project). The agent will correctly stop and report it. Widen the allowlist for the shell patterns the skill needs; do not switch to a bypass mode (the harness classifier blocks that).
- "Settled" is not "idle". An agent waiting on a background reviewer looks idle. Settle on: root idle, no worker or reviewer pane working, screen stable for 60–90 s. Monitor in chunks under the tool's timeout.
- A shim that mimics a missing route must carry no review logic. Smoke-test it end to end (one tiny call) before a full trial.
- Skill-owned human steps (plan approval, intake answers) are given by a scripted user with the same words each trial, recorded verbatim, and stated as such in the words the tool records. Take **no** decision on an escalation unless the protocol decided it in advance.
- Void a trial the moment a harness fault means the skill did not run. Keep it in a void log with the cause; never count it, never delete it.

## 7. Collect evidence

Per trial: hidden-test result, regressions, visible suite, diff vs fixture head, wall-clock, reviewer calls, rounds, verdicts, **raw reviewer text**, orchestrator's final report, route and model per dispatch (from the tool's own records), tokens (Claude from transcripts, Codex from rollouts matched by working directory, Sol from the CLI's reported usage; `null` when nobody reported it, never 0), scripted-user turns, launch command. Sanitize home paths; scan for credential patterns before publishing.

Compliance: check each skill's own stated steps against the transcript (did it stop when the budget said stop, decline nits with reasons, refuse to substitute a model, report usage, claim approval it did not have).

## 8. Interpret

Keep four sections apart: source-confirmed facts, measured results, interpretation, unknowns. Match findings to seeded defects by "file + mechanism" and say it is a judgement. Report process costs (calls, tokens, diff growth) next to outcomes. State which composition has one owner for finding disposition, retry budget, reviewer independence and final approval, and that no loop nests inside another.

## 9. Map to Arbor (use the existing contracts; no new schema)

| Step | Arbor contract | Who |
|---|---|---|
| Hypotheses about the pair | `gaia.arbor-edge-declaration/v1` (relations: stabilizes, amplifies, conflicts, recovers, compresses-after, unlocks, duplicates) | Drafted by the agent; owners get primary attribution |
| Each control/treatment comparison | `gaia.arbor-edge-observation/v1` (one receipt per comparison, conclusion-free, both arms pin task, fixture, evaluator hashes) | Agent |
| Support: confirmed, qualified, revised, inconclusive | `gaia.arbor-edge-interpretation/v1` | **Curator only** |

Both endpoints must be canonical registry skills with content pins. If one is missing, file intake first. Guarded paths (`registry/arbor/sources`) need a Verifier; a proposal PR keeps its drafts in `evidence/` and imports nothing.

## 9b. Publish

Research PR in `gaia-research` (harness, fixtures, protocol, run records, report). Arbor issue and proposal PR in `gaia-skill-tree`. Open an issue in `gaia-skill-heaven` only for a defect actually observed in the Skill Heaven plugin or Skills API. Do not file issues on another person's repo without their owner's say-so; draft them locally. Stop at "ready for review".

## 10. Human governance

The human approves: spend, scripted approvals' scope, what is published, and every Arbor interpretation. Herdr (or any session manager) runs and observes sessions; it holds no authority to approve, merge or deploy.

---

## Addendum (round 2, 2026-11-29): gates that would have saved round 1

Everything above stands. Round 2 added hard gates, all implemented in `scripts/arbor-pair-bench/` (`PROTOCOL-v2.md`, `AMENDMENT-1-v2.md`). Follow them in this order.

0. **Calibrate before treating.** Two no-skill anchors (the lead model *and* the reviewer-vendor model as authors) must leave headroom on the fixture before any skill arm runs. Pre-register the band, a hard core of tests never fixed, the number of candidates, and a terminal stop. If an anchor saturates on its first run, stop that candidate (`bin/gate-check`); never run the matrix "to finish it". Round 2 ran four fixtures across two constructs and every anchor saturated.
1. **Hash before you run.** Protocol, fixture bundle, hidden tests, task text, SPEC and traceability go into a dated hash file committed *before* the first anchor run. A construct change is a dated amendment committed before authoring.
2. **Separate constructs.** *Repair* (fix seeded deviations from a SPEC) is spec-diffing; *build* (implement from a SPEC, hidden behavioural tests) is Office's and Sol Loop's native mode. Never pool or compare them.
3. **Audit the instrument.** A non-arm model checks that each hidden test is determined by the SPEC; tighten the SPEC or remove the test, then re-audit. Cap any one mechanism class at 25%; rerun determinism 20 times on the reference.
4. **Preflight is a receipt, not a feeling.** `pair-preflight` (pins, auth by status command, no API-key variables, scoped-home integrity, child-process env read from the child, one live call per route with model and effort read from the *rollout*), `activation-probe` (activation from a runtime event with a negative control), `rollout-facts` (the runtime's own record of model, effort, sandbox, subagent tree).
5. **Read the runtime record, not the agent's report or the JSON stream.** Native Codex hides spawn events from `--json`, encrypts inter-agent text, defaults a spawned child to effort low and inherits the parent's sandbox. A reviewer that can write is checked by the snapshotter, not trusted.
6. **Classify failures, do not void them.** Ten classes, a (skill, runtime, route) tuple, owner, linked retry; harness faults are excluded, skill gaps and runtime limitations are results scoped to their route.
7. **Negative controls find contamination.** An agent told a skill's name will search the disk for it; a bundled skill can misfire on a phrase. Keep skill names out of anchor prompts and scan for skill-path reads.
8. **Fix tool bugs openly.** A tooling slip found mid-run gets a dated note and a recount, never a silent edit.

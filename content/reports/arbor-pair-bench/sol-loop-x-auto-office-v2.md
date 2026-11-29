# Sol Loop × Auto Office, round 2 — methodology repair and a gated revalidation (smoke evidence)

<!-- Status: DRAFT FOR HUMAN REVIEW. Live workstation observations; not clean-sandbox installs (B5). Decides nothing; no governed interpretation. -->

**Verdict for the pair: INCONCLUSIVE.** The comparative matrix was **not run**, by design: both candidate fixtures failed the pre-registered admission gate: in the single calibration run per anchor, the no-skill baselines already fixed everything. The gate worked as written; what did **not** exist was a pre-anchor check that the second candidate (R2) met its own design constraints (section 4), so the stop reflects an **exhausted candidate budget**, not proof that no suitable instrument exists. What round 2 did establish is **functional, source-confirmed and measured facts** about how the original skills activate and what each runtime can and cannot give them (section 2), a **failure-attribution record** replacing the single "void" bucket (section 3), a **reusable gated harness** (section 6), and an **evidence-classification proposal** for the founder (section 7). Round 1 (`sol-loop-x-auto-office.md`, PR #346's first commit) is preserved unchanged.

Evidence legend used throughout: **[source]** read in upstream text/code, **[measured]** observed in a live run with the runtime's own record, **[interp]** the lead's reading, **[unknown]** not established.

## 1. Where each required deliverable lives

| # | Deliverable | Where |
|---|---|---|
| 1 | Sol Loop native Codex assessment | section 2 |
| 2 | Failure-attribution report | section 3, `data/failures.jsonl` (11 records, schema-validated) |
| 3 | Opus-reviewed benchmark protocol | `protocol/PROTOCOL-v2.md`, `AMENDMENT-1-v2.md`, `opus-review-1.md`, `opus-review-2.md`, `opus-review-3.md` |
| 4 | Reusable harness preflight | section 6; `bin/pair-preflight`, `activation-probe`, `rollout-facts`, `snapshotter`, `gate-check`, `pair-trial`; receipts in `evidence/preflight/` |
| 5 | Evidence-classification amendment proposal | section 7; `docs/research/evidence-classification-amendment-proposal.md` |
| 6 | Controlled benchmark evidence | **none: no candidate passed its eligibility gate** (section 4) |
| 7 | Updated Arbor proposal | section 8; gaia-skill-tree PR #2565 addendum |
| 8 | Reusable runbook | `skill-pair-runbook.md` (updated) |
| 9 | Remaining work and blockers | section 10 |

## 2. Sol Loop: three invocation paths

### A. Upstream-intended operation
- **[source]** `t3dotgg/tstack@11e37a7`, `skills/sol-loop/SKILL.md` (sha256 `1db1eb4c…0ba10`, equal to the registry's pinned link; the registry's `contentSha256` is the hash of the registry *record* file, a different object). Trigger: description "Use when the user says 'sol loop'". README: skills "work in Claude Code and Codex", install by copying into `~/.claude/skills` or `~/.codex/skills`; "`council` and `sol-loop` need subagents on other providers' models. T3 Code does this with `delegate_task`. Otherwise you need a harness that can run those models."
- **[source]** The skill names T3 Code tooling first (**[interp]** its main design target): it names `orchestrator_capabilities` and `delegate_task` (`role: review`, `mode: async`) and says "Outside T3, use a native Sol subagent and keep its ID. In Claude Code, use a custom subagent only if it is set up to run Sol. If no route runs Sol, report the blocker. Do not substitute a model."
- **[source]** Native to the skill: budget (3 rounds, 5 for security/state), one reviewer, ledger, disposition rules, minimality, stop and ship rules. The skill leaves the route to Sol, reviewer sandboxing and usage reporting to the environment (**[interp]**; it does govern timeout handling: "Timeout, error, or no reply is not approval"). The skill states no effort setting for the reviewer ("add `on <effort>` only if verified").
- **[source]** It does not explicitly claim Codex-native execution beyond the README line and "native Sol subagent".

### B. Native Codex execution (probe n1; functional observation, **not** a trial)
Runtime Codex CLI 0.172.0, scoped `CODEX_HOME` holding the byte-identical skill, orchestrator `gpt-6.2-sol@high`, `$sol-loop`. Evidence: `evidence/probes/native-codex-sol-loop-n1/` (runtime record via `rollout-facts`; raw rollouts stay local, hashes recorded).
- **[measured] Activation.** The skill was injected as a `<skill>` item and its file read; negative control (same prompt, scoped home without the skill) did not inject it (`evidence/preflight/act-codex-*.json`).
- **[measured] Independent reviewer, in a limited sense.** The agent first called the T3 `orchestrator_capabilities` tool (absent), then used Codex's native `spawn_agent` (`task_name: sol`, `model: gpt-6.2-sol`, `fork_turns: none`): a **separate child thread** (own rollout, depth 1). Rounds 2–3 used `followup_task` to the saved child. 3 rounds, child verdict approve (orchestrator's paraphrase).
- **[measured] Differences from the skill's intent**, each isolated by a probe where practical:
  - the child ran at **effort low** while the orchestrator ran high; probe e1 (this scoped config, one probe each) shows `spawn_agent` accepts a `reasoning_effort` parameter and that the default was low; the skill deliberately leaves effort open ("only if exposed"/"only if verified"). **Not** a skill gap by the schema's rule (the skill has an instruction for this route); recorded as a comparability issue for the benchmark (FR-007, METHODOLOGY_FAULT, owner gaia-benchmark). No harm from low effort was shown;
  - the child **inherited workspace-write** (no per-agent sandbox parameter exists): "review only" is an instruction, not an enforced property (RUNTIME_LIMITATION; mitigated by the snapshotter's reviewer-write check);
  - inter-agent message bodies are **encrypted** in the rollout and `codex exec --json` emits **no** spawn/send events, so raw reviewer text is not auditable on this route; only the orchestrator's paraphrase is readable. Child tokens (~405k) are in the rollout; the orchestrator said "usage unavailable", which is compliant with the skill (RUNTIME_LIMITATION);
  - author and reviewer are the same model family (Sol orchestrates, Sol reviews): "independent" means **separate context only**, never separate model.
- **[measured, n=1, retired fixture]** In that one probe native Codex **did** run bounded rounds, an orchestrator-kept ledger and a separate reviewer context. It did **not** by default give reviewer effort parity, reviewer read-only enforcement, or auditable reviewer text. **[interp]** None of this is a defect of the skill's stated workflow; each is a property of the (skill, runtime, route) tuple.
- **[unknown]** How the native route behaves on a task with real headroom; whether a README-style route note setting `reasoning_effort` changes outcomes.

### C. Claude Sonnet + declared Codex route (the round-1 architecture)
- **[measured]** Original skill byte-identical under Claude Code, activated by the phrase/skill (Skill tool event); Sol reached through the declared shim `sol-delegate` (no review logic) running `codex exec -m gpt-6.2-sol -c model_reasoning_effort=high -s read-only` in a Herdr pane. **[source]** the sandbox flag requests read-only (a blocked write was not observed); effort is explicit, raw reviewer text is saved, usage is reported by the CLI.
- **[interp]** Differences between B and C originate mainly in the **runtime and route**, not the skill text: effort (runtime default vs explicit), sandbox (inherited vs flag), audit (encrypted vs file), author model (Sol vs Sonnet). A1-vs-A2 outcome differences must never be read as a skill effect (protocol v2.1 section 1). No such comparison was run.

### Activation matrix (all by runtime event, with negative controls; `evidence/preflight/act-*.json`)
| Route | Positive | Negative control |
|---|---|---|
| Codex `$sol-loop`, skill installed | injected, read: **activated** | home without skill: not injected |
| Claude Code, phrase "sol loop", skill in project | Skill tool_use `sol-loop`: **activated** | no skill: Claude's bundled `loop` skill fired instead; sol-loop not activated |
| Claude Code, plugin skill via Skill tool (`auto-office:auto-office`) | Skill tool_use: **activated** | n/a |
| Claude Code `-p '/auto-office:auto-office …'` (print-mode slash) | zero-turn synthetic result, **no activation** (method limitation, not an Office defect) | n/a |
| Herdr typed vs pasted slash command (round 1) | typed alone: runs; pasted: text | n/a |

Two contamination surfaces found by the negative controls: a Codex agent told about "sol-loop" can **find and read a skill copy anywhere on disk** (read-only sandboxes allow reads), and Claude's bundled `loop` skill misfires on the phrase "sol loop". Mitigations adopted: no skill names in anchor prompts; `rollout-facts` flags skill-path reads per run.

### Auto Office isolation (source-confirmed, partly measured)
- **[source]** `dispatch.py` (~l.2842) writes each dispatch's `agent.env` from an allowlist: `OFFICE_*`, `AUTO_OFFICE_*`, `XDG_*`, `PYTHONPATH`, `PATH`, `PYTHONPYCACHEPREFIX` (+ per-harness env for opencode permissions). `CODEX_HOME` is not carried, which is why round 1's Office-launched Codex ran under the real `~/.codex`. **[interp]** This looks like deliberate environment hygiene rather than a bug; it is an integration gap for anyone wanting a scoped agent home (candidate upstream note: a documented harness-env passthrough).
- **[measured]** A PATH-only child resolves a PATH shim that pins `CODEX_HOME` (`pair-preflight` C06b). **[unknown]** that Office's own reviewer dispatch picks the shim up end to end (needs an Office run; not executed because no Office arm was eligible).

## 3. Failure attribution (replacing the single "void")
Ten classes with written decision rules (`schemas/failure-record.schema.json`): the seven proposed plus AGENT_NONCOMPLIANCE, QUOTA_OR_AUTH, SCORER_FAULT, added after Opus review. Every record carries primary and contributing causes, the (skill, runtime, route) tuple, an owner, and links the retry; originals are never deleted (`data/failures.jsonl`).

| ID | Attempt | Primary | Contributing | Owner |
|---|---|---|---|---|
| FR-001 | F2-A-r1 (`-a never` rejected) | HARNESS_FAULT | METHODOLOGY_FAULT (no minimal live call first) | gaia-benchmark |
| FR-002/003 | F2-B-r1, r2 (slash command pasted) | HARNESS_FAULT | RUNTIME_LIMITATION | gaia-benchmark (Herdr has no documented run-command primitive: contributing gap) |
| FR-004 | F2-D-r1 (undeclared directory) | HARNESS_FAULT | METHODOLOGY_FAULT | gaia-benchmark |
| FR-005 | F2-C (preferred_seed assumed to select Sol) | METHODOLOGY_FAULT | SKILL_GAP | gaia-benchmark; arm not counted for reviewer claims |
| FR-006 | Office reviewers under real `~/.codex` | ENVIRONMENT_CONTAMINATION | RUNTIME_LIMITATION | gaia-benchmark (Office's allowlist is a contributing property) |
| FR-007 | native child effort low vs lead's high | METHODOLOGY_FAULT (A1/A2 comparability) | RUNTIME_LIMITATION | gaia-benchmark |
| FR-008 | child inherits workspace-write | RUNTIME_LIMITATION | — | codex-cli |
| FR-009 | reviewer text encrypted / no stream events | RUNTIME_LIMITATION | — | codex-cli |
| FR-010 | placebo contamination surfaces | ENVIRONMENT_CONTAMINATION | RUNTIME_LIMITATION | gaia-benchmark |
| FR-011 | print-mode slash no-op | RUNTIME_LIMITATION | — | claude-code |

All four of round 1's "voids" are HARNESS_FAULT (none was a skill finding). Two items round 1 did not call faults are now recorded: FR-005 (Arm C was not pure Sol until pinned; v2 requires per-gate reviewer verification and MIXED labelling) and FR-006 (reviewers ran under the real `~/.codex`). FR-007 (native child effort) was first filed as a skill gap and **reclassified** after Opus checkpoint 3 because the skill has an instruction for the route and deliberately leaves effort open. Runtime limitations (FR-008, FR-009) are **results** scoped to their (skill, runtime, route).

## 4. Calibration: why no comparison was run
Protocol v2.1 (pre-registered by hash before any anchor run; `protocol/PREREG.json`) required each fixture to leave the **no-skill anchors** headroom before any skill arm touched it: two anchors (Sonnet and Sol as authors), a [2,6]-of-9 band, a hard core of ≥2 never-fixed defects, a hashed reserve of defects and a hard cap of three candidates. All anchor outcomes, by fixture (every cell is a single run; "saturated" means "fixed everything in that run", never a rate):

| Fixture (construct) | Authored by | Anchor | Runs | Result |
|---|---|---|---|---|
| F1 (repair, round 1) | lead (Sonnet family) | Sonnet 5.5 high | 1 | 6/6 |
| F2 (repair, round 1) | lead | Sonnet 5.5 high | 2 | 9/9, 9/9 |
| F2 | lead | Haiku 5.5 low | 2 | 9/9, 8/9 |
| R1 (repair; 9 seeded deviations from an explicit SPEC) | lead | Sonnet 5.5 high | **1** | 9/9 (~87 s) |
| R1 | lead | gpt-6.2-sol high | **1** | 9/9 (~2 min) |
| R2 (build; 15 hidden tests) | lead | Sonnet 5.5 high | **1** | 15/15 (~92 s) |
| R2 | lead | gpt-6.2-sol high | **1** | 15/15 (~4 min) |

R1's early stop (one run per anchor) was applied after seeing the result and is disclosed as post hoc (Opus accepted it); R2's early stop was pre-registered in Amendment 1. Both gate receipts are FAIL (`evidence/calibration/R1`, `R2`). Candidate R3 was voided in writing and is refused by the tooling; the comparative matrix (P-S, P-Sol, P-SS, A1, A2, B, C, D) was therefore **not run**, no Arm E was designed, and no controlled benchmark evidence exists in this report.

**What this does and does not support.** **[measured]** On four lead-authored fixtures of one family (small zero-dependency Node library, explicit SPEC, hidden tests), every no-skill anchor run left no headroom except one run at 8/9. **[interp, limited]** This says nothing about either skill, and it does **not** show that this kind of instrument cannot have headroom. Four fixtures from one authoring process are not independent evidence: the lead is a Sonnet-family model and the P-S anchor is the same family. Other explanations remain open: shell-enabled agentic test-running combined with "keep npm test passing" and visible examples; simply strong authors. Two cheap discriminators were **not run**: a no-execution single-shot anchor, and one externally sourced task (a real bug from a public repository).

**R2 did not meet its own design constraints, so the build construct is untested at the specified scale.** Amendment 1 section C asked for roughly 300–500 lines of author-written code over a few modules, a SPEC of invariants and worked examples, and sequences across at least two modules. Measured from the files: the reference `queue.mjs` is 128 lines (the anchors wrote ~290 lines each), the feature is one new module beside two tiny provided files, and the SPEC is mostly per-function rules with a short invariants section and one worked example. The ambiguity audit's five PARTLY items were resolved by tightening wording (more per-function rules), a pro-saturation edit that did not change the FAIL verdict. Authoring took ~6.5 minutes of the 4-hour cap and **no pre-anchor conformance check existed**; R2 therefore consumed the terminal slot without being shown to meet section C. The stop is kept because the pre-registered budget is exhausted. A future candidate would need a new, governance-visible amendment. See `protocol/CORRECTIONS.md` (including that the R2 gate receipt came from post-pre-registration tooling with a two-line fix that does not touch the criteria).

## 5. What this does and does not change about the round-1 claims
See the audit table in section 9. In short: round 1's functional behaviour observations stand; its "leaning" statements (redundant, conflicting) are **hypotheses**, and Arm C's reviewer routing was mixed and environment-contaminated, so it must not be cited as "Sol as lane reviewer conflicts" without those qualifiers.

## 6. Reusable harness (research-owned, `scripts/arbor-pair-bench/`)
| Tool | What it enforces |
|---|---|
| `pair-preflight` | pins (repo, commit, path, sha256, byte-identical installed copies, registry-pin gap), versions, no API-key variables (names only), ChatGPT and claude.ai login checks, scoped-home integrity (auth symlink, no AGENTS.md/hooks, declared skills only), Herdr reachability, Herdr `--env` and PATH-shim propagation read from the child, one live call per route with model/effort read from the rollout. Live receipt: PASS (`evidence/preflight/p1-live.json`). |
| `activation-probe` | activation judged from runtime events with a negative control |
| `rollout-facts` | the authoritative per-thread record (model, effort, sandbox, subagent tree, tool-call names, tokens, skill-path reads) |
| `snapshotter` | continuous per-defect timeline from private-copy evaluation; makes "fixed before review / after finding / never" and the reviewer-write check possible |
| `gate-check` / `pair-trial` | tooling-enforced hard stop: matrix runs refused without a PASS gate receipt; any candidate beyond R2 refused |
| `failure-record` schema | ten classes, route tuple, retry linkage |

Reuse, not a competing registry: pins compare against the registry's own named record and installability projection; Arbor remains the owner of skill and dependency maps.

## 7. Evidence-classification proposal (decides nothing)
`docs/research/evidence-classification-amendment-proposal.md` proposes four separable axes (execution authenticity; environment integrity; experimental strength; claim support) and which combinations may support functional receipts, comparative statements and inputs to a governed interpretation. It changes no ratified text (B2–B5 stand), adds no Arbor field, and promotes nothing automatically. The founder-governance vehicle is an RFC issue (founder/README rule 5), opened separately.

## 8. Arbor proposal (gaia-skill-tree PR #2565, issue #2564)
Draft claims **duplicates** and **conflicts** were reviewed: both are stated as conditional hypotheses with explicit conditions, a falsifier, evidence-tier labels and a "not claimed for…" clause. **Round 2: no instrument with headroom was found; both claims remain untested hypotheses. Round-1 observation receipts are withdrawn as evidence for either claim and kept only as functional observations (activation, compliance with stop and no-substitution rules, routing behaviour).** Under the v2 rules round-1 arms B, C and D are excluded from comparison (environment contamination, mixed routing), and "D found nothing seeded" is uninformative because B had already fixed everything. **Nothing is proposed for admission or interpretation:** no redundancy or conflict interpretation, no "native Codex supports sol-loop" capability edge, no effort-dependency edge. Curator notes only: the registry's `sol-loop` description ("addresses reviewer and review-bot feedback…") does not match the skill's own text (orchestrates an external Sol reviewer); the registry pins Auto Office 1,065 commits behind what was exercised.

## 9. Audit of round-1 statements
| Round-1 statement | Class | Round-2 status |
|---|---|---|
| Auto Office does not invoke or reference Sol Loop | source-confirmed | stands (commit-pinned) |
| Sol Loop names no Claude Code route to Sol; needs a shim | source-confirmed + measured | stands for Claude Code; incomplete: native Codex needed no shim in one probe (section 2B) |
| Auto Office's policy lists codex Sol as dispatchable; seeding does not select it, `--review-as` does | source + measured | stands; reframed as FR-005 |
| Orchestrators followed their skills' stated behaviours (stop on blocker, no substitution, ledger, honest "no approval") | demonstrated functional behaviour | stands (n=1 each, transcript-judged) |
| Persistence of Office's record after orchestrator death; three executors stayed in scope; two concurrent Sol reviewers isolated | functional observation, n=1 | stands as n=1; resumption by a fresh orchestrator was not tested |
| Matching Sol findings S1–S9 to seeded defects | lead's judgement, unblinded | stands only as a judgement; v2 requires normalisation, a non-arm matcher and a blind κ check before any such claim |
| "Office arms changed ~4× and ~11× as many lines" | measured but mixed src and test lines | **retired as a comparison**; v2 reports src and test lines separately |
| "Sol as Office lane reviewer escalated at the cap" (C) | measured, one lane, **mixed routing and real `~/.codex`** | reported only with those qualifiers; not a skill-pair property |
| Leaning "redundant" / "conflicting" | interpretation | hypotheses; untested |
| "Reproducible without the custom Gaia skills" | functional | **stands with residue**: the global instructions still loaded in Claude arms, the shared skill surface stayed visible, contamination surfaces enumerated in FR-010 |
| Verdict INCONCLUSIVE | conclusion | stands. Round 1 reached it through its own ceiling amendment (not v2's gate); round 2 reaches it through v2's pre-registered gate receipts |
| §6 "Evidence supports D. No integration by default" and the selective-hybrid recommendation | interpretation on saturated comparisons | **retired** (rests on comparisons that cannot rank arms; a status banner now sits on the round-1 report) |
| "Sol Loop alone changed fewer lines (69)" | measured, mixed src/test | **retired** with the 4×/11× claim |
| Answer 4: "two independent authorities, neither can signal done" | interpretation | stays an interpretation; not evidence |
| v1 Office arms B, C, D as comparison data | measured | **excluded from comparison** under v2 rules (FR-006 environment contamination; C mixed routing) |

## 10. Remaining work and blockers
- **Intentionally stopped:** the comparative matrix (and Arm E), because both fixtures failed their admission gates. No retry without a new, governance-visible methodological proposal; the tooling refuses further candidates.
- **Not run (cheap discriminators for the saturation question):** a no-execution single-shot anchor; one externally sourced task (a real bug from a public repository); a fixture authored by a different model family or person.
- **Not executed, blocked by the stop:** Office reviewer end-to-end isolation with the PATH shim; Q6 orchestration quality; resumption by a fresh Office orchestrator; A1 vs P-Sol contrast.
- **Needs a human:** admit or not the Arbor declaration (Verifier); curator interpretation of the two draft claims; refresh of the stale Auto Office registry pin; whether to file the drafted upstream notes (nothing was filed on any third-party repo); the founder decision on the evidence-axis proposal; the matcher-model disagreement with Opus (see section 11).
- **Candidate upstream notes (drafted, not filed):** Sol Loop: name the reviewer-effort control (`reasoning_effort`), note that native Codex children inherit the parent's sandbox and that inter-agent text is not auditable; Auto Office: document why `CODEX_HOME` is not carried and offer a harness-env passthrough; Herdr: a documented "run slash command" primitive.

## 11. Independent methodology assessment (Opus)
Opus reviewed at three mandatory checkpoints; reviews are saved verbatim (`protocol/opus-review-1.md`, `-2.md`, `-3.md`), with the lead's responses (`opus-response-1.md`, `-3.md`). Opus did not approve any comparative result because none exists.
- **Checkpoint 1 (pre-experiment): PROCEED-WITH-CORRECTIONS.** Ten gates adopted (fresh calibration reps, hashed reserve pool, oracle-hint and hard-core admission, per-round attribution, loop placebo P-SS, blinded matcher pipeline, ten failure classes, three primary contrasts, authoritative per-dispatch records, declared caps). Notable concern: calibrating only against the Sonnet placebo biases toward any different model; answered with a two-anchor rule.
- **Checkpoint 2 (after R1 calibration): BUILD-R2-REDESIGN-TASK.** The repair construct is spec-diffing; build one terminal candidate with a changed construct; R3 forfeited. Adopted. (The lead's "7 of 8" figure given to Opus at this checkpoint was wrong; corrected in `CORRECTIONS.md`.)
- **Checkpoint 3 (pre-publication): PUBLISH-WITH-CORRECTIONS.** Highest-severity finding: R2 did not meet its own design constraints, so the build construct is untested at scale; also that the "instrument class" inference overreached, tooling hashes drifted after pre-registration, failure records violated the schema's own rules (FR-007 reclassified), several [source]/[measured] labels were mislabelled, and the Arbor receipts must be withdrawn as support. **All adopted; this report and `data/failures.jsonl` were corrected accordingly.**

**Unresolved disagreement (human decision):** the matcher model for scoring review findings. Opus proposed Opus-as-matcher; the lead holds Opus is advisory-only and should not score experiment outputs (the audit-vs-scoring line is "no experiment data in the input"; Opus did execute the K3 instrument audit under that line). Not exercised, because no review arm ran.
**Resolved in Opus's favour:** FR-007 classification; keep the stop on a non-conforming R2 (both agree), with the disclosure above.

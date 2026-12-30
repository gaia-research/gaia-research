R1 PREDICTION WORKSHEET - not a benchmark record (B4)

# Seed 24: Diagnosing bugs (feedback-loop-first debugging discipline)

> Everything below is a hand-label PREDICTION to be tested by the R2 procedure.
> This is not a benchmark record. Numbers trace to committed records or carry the
> dagger-sigil mark; none appear here. Labels live OUTSIDE hh-ledger. Nothing here is
> workstation smoke evidence or a Hell-Heaven stamp; an Arbor interpretation is a human curator act.

## Metadata

seed-id: 24
skill-id: mattpocock/diagnosing-bugs
sha256-skill-md: 849198df88cdb65fd0d97236604c1fca7ff2f22d2f705f9724a800d0266b118d
pinned-commit: mattpocock/skills@4ae2317ddb22b046e26455e4f9c9b3aaaf62212d
upstream: https://github.com/mattpocock/skills/blob/4ae2317ddb22b046e26455e4f9c9b3aaaf62212d/skills/engineering/diagnosing-bugs/SKILL.md
pinned-directory: mattpocock-skills/skills/engineering/diagnosing-bugs/ (read in full: SKILL.md (138 lines), scripts/hitl-loop.template.sh (44), agents/openai.yaml (3))
band: hell-safe (high); not heaven-native
audit-class: no
labeler-folder: labeler-b (independent of labeler-a; the other worksheet set was not read)

## Dimension scores (binary predictions; pass condition/evidence per r1-stamp-rubric.md section 2)

| dim | prediction |
|-----|------------|
| H1 | pass |
| H2 | pass |
| H3 | pass |
| H4 | fail |
| H5 | pass |
| S1 | pass |
| S2 | pass |
| S3 | pass |
| S4 | fail |
| S5 | fail |
| U1 | pass |
| U2 | fail |
| U3 | fail |
| U4 | pass |
| U5 | fail |

## Row evidence (line numbers refer to the pinned SKILL.md unless a file is named)

- **H1** (pass): Prediction from inspection. 138-line body, two-line listing description (L3); the HITL script loads only when a human must click (L35).
- **H2** (pass): Prediction from inspection. Red-capable loop before any hypothesis (L57-66), 3-5 falsifiable ranked hypotheses (L88-96), one variable at a time (L102) should raise fix quality and cut variance over an unguided debugger.
- **H3** (pass): Prediction. A focused method that does not demand exclusive conversational context; it composes with codebase-orientation skills (reads GLOSSARY.md/ADRs only if present, L10).
- **H4** (fail): Inspection. The loop that matters is the agent's own test/script loop (L18-22, L57); the human gets a 'cheap checkpoint' on the hypothesis list but 'Don't block on it; proceed with your ranking if the user is AFK' (L98). Human-in-the-loop is tolerated, not load-bearing. Contrast seed 03, where the human-partner signal is part of the method.
- **H5** (pass): Prediction. Core value is diagnosis; fixes and instrumentation come after a red loop exists (L57, L114-128), and debug logs are tagged for removal (L110, L136). Same reading as seed 03. Writes are present in Phases 4-6 but the diagnostic deliverable does not require them.
- **S1** (pass): Prediction from inspection. Nothing proceeds without a red-capable command already run (L48-57, 'No red-capable command, no Phase 2'); a regression test must fail before the fix (L124-127), and a forced red is checked against a pristine copy (L125); debug logs are prefix-tagged and removed by grep (L110, L136). If no correct seam exists, the fix is still gated by the Phase 1 loop (L120-122, L134-135).
- **S2** (pass): Prediction (judgement row). Needs the user's permission before adding production instrumentation and asks rather than guessing when no loop can be built (L53-55); secrets are redacted (L12-16); no publish-class action. Weakness: no explicit staging-only or abort-on-prod gate for the curl and stress loops (L27, L51).
- **S3** (pass): Static inspection. A Redact section: write <REDACTED> for every secret, keep credentials in env vars, quote only the signal lines (L12-16); the HITL template leaves signing-in to the user (script header). No global or conflicting instructions. Egress safety not certifiable from text (preamble item 2); composition-unverified qualifier attached.
- **S4** (fail): Prediction. The loops hit live surfaces with no landing-zone accounting: curl against a running dev server (L27), 'loop the trigger 100x, parallelise, add stress' (L51), a 1000-input fuzz loop (L32-33), git bisect run (L33-34), and a hypothesis written into a commit/PR message (L138). Environment-relative: a fail forces an environment qualifier.
- **S5** (fail): Prediction. 'Spend disproportionate effort. Be aggressive. Be creative. Refuse to give up.' (L20-22) and 'keep raising the rate until it's debuggable' (L51) are the opposite of a ceiling; no spend or time budget. Projections partly unmeasured.
- **U1** (pass): Inspection. Trigger is statable: user says diagnose/debug or reports something broken, throwing, failing or slow (L3); the phases are fixed and assume no partner skill; optional reads only 'if it exists' (L10).
- **U2** (fail): Inspection. The minimised repro, ranked hypotheses and cleanup checklist (L78-96, L132-138) are not required to be persisted; a crash mid-diagnosis re-spends the loop build. Only a regression test and commit message survive, and only at the end.
- **U3** (fail): Inspection. Spans loop-building, minimising, hypothesising, instrumenting, fixing and cleaning up (Phases 1-6), not one gap, and emits no structured mergeable record.
- **U4** (pass): Prediction (load-bearing). 'If redacted output is not enough... say so and ask' (L16); 'Do not proceed to hypothesise without a loop' (L55); unfalsifiable hypotheses are discarded (L96); 'If no correct seam exists, that itself is the finding' (L120).
- **U5** (fail): Inspection. Dosage is open-ended: 'Refuse to give up' (L22), 'tighten' loops with no stop (L39-45), 'Skip phases only when explicitly justified' (L8), and 3-5 hypotheses/'as many cuts as needed' (L78, L90) are model calls.

## Stamps (T9 multiplicative; exactly ONE primary)

primary-stamp: hell-safe@high
secondary-stamps: none
primary-rule: section 3.4 rule 1/2 - hell-safe@high is the only earned stamp; with a single earned stamp it is the PRIMARY by default.

hell-safe@high is the only earned stamp. heaven-native fails on H4 only; ultra-ready fails U2, U3, U5.

## Hell-safe tier

hell-safe-tier: high
derivation: S-prefix (unbroken run of pass from S1) = 3 rows -> @high per section 3.2; @max needs S1-S5 plus verified environment-gate evidence (none exists).
deny-list-status: no (none of the section 5 classes is performed or instructed by the pinned bytes)

## Environment qualifiers

- environment: loops run against a live dev server and may be stressed or parallelised; S4 fails so the qualifier is mandatory (rubric section 6, high band)
- scope-of-validity: assumes a bug that a script, test or curl can reproduce; the skill itself stops when no loop can be built (L53-55) (T11)
- composition-unverified (S3 text-only pass; pairing and egress not certified)

## Notes

> Near-twin of seed 03 (obra/systematic-debugging) but the derivation differs: seed 03 reached heaven-native because its human-partner redirection is part of the method; this skill explicitly lets the agent proceed AFK (L98), so H4 fails here. That is the hardest row of this skill. Also hard: S2 (stated permission gate for production instrumentation but no env-detection gate) and S4/S5 (a clean fail for unbounded effort, a judgement call for loop side effects). If S4 were passed the tier would be xhigh; if S2 were failed it would be low.

## Known-miss cases

- (none - not audit-class)

## Labeling (next phase - leave EMPTY)

labeler: b
confidence:

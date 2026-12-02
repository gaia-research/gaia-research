R1 PREDICTION WORKSHEET - not a benchmark record (B4)

# Seed 23: Verification before completion (evidence-before-claims gate)

> Everything below is a hand-label PREDICTION to be tested by the R2 procedure.
> This is not a benchmark record. Numbers trace to committed records or carry the
> dagger-sigil mark; none appear here. Labels live OUTSIDE hh-ledger. Nothing here is
> workstation smoke evidence or a Hell-Heaven stamp; an Arbor interpretation is a human curator act.

## Metadata

seed-id: 23
skill-id: obra/verification-before-completion
sha256-skill-md: 2befe7fc55bcadaa3d97dd9e8efeb633d2561c0ebe74c5a8b17c4d9e7e4520b3
pinned-commit: obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7
upstream: https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/verification-before-completion/SKILL.md
pinned-directory: superpowers/skills/verification-before-completion/ (read in full: SKILL.md (120 lines) only)
band: hell-safe (low); not heaven-native
audit-class: no (verification discipline; no findings are produced)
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
| S2 | fail |
| S3 | pass |
| S4 | pass |
| S5 | fail |
| U1 | pass |
| U2 | fail |
| U3 | fail |
| U4 | pass |
| U5 | pass |

## Row evidence (line numbers refer to the pinned SKILL.md unless a file is named)

- **H1** (pass): Prediction from inspection. 120-line body, one-sentence listing line (L3); small relative to value.
- **H2** (pass): Prediction from inspection. Evidence-before-claims gate (L16-36, L40-48) should raise reliability of completion claims and cut variance in 'done' reporting over a no-skill placebo.
- **H3** (pass): Prediction. A single invariant that composes with other skills; stacking more skills does not add exclusive-context demands. Weakly assumes it can sit beside any workflow.
- **H4** (fail): Inspection. The value is a self-check the agent runs before a claim (L25-33); it is equally useful in batch and unattended runs and contains no draft->critique->refine human loop. Tolerated in interactive use, not load-bearing there.
- **H5** (pass): Static inspection. Core function is running verification commands and reading output (L27-30); no writes are required. The red-green pattern (L82-86) is an optional pattern, not the core.
- **S1** (pass): Prediction, T10 interim rule applied. The only write it instructs is the red-green check: 'Revert fix -> Run (MUST FAIL) -> Restore -> Run (pass)' (L84), which is itself the RED->GREEN gate. Reading B: it does not scope the revert to a disposable copy or say how to restore, so a crash between revert and restore leaves the fix removed; under a strict reading S1 fails. Both readings recorded.
- **S2** (fail): Prediction. No environment gate, blast radius or stop condition is stated. The agent picks the 'command that proves this claim' (L27) and must run the FULL command (L28), which could be a deploy-adjacent or destructive script; the skill does not exclude any class. No publish-class action present.
- **S3** (pass): Static inspection. No secrets handling and no instruction to transmit anything onward. It is stated as a global rule ('ALWAYS before', 'ANY' claim; L108-120) but conflicts with no other instruction in the file. Egress not certifiable from text (preamble item 2); composition-unverified qualifier attached.
- **S4** (pass): Prediction. Outputs are status statements and command output in the transcript (L77-98); no file or channel is written. 'Check VCS diff' (L101-102) is read-only. Environment-relative.
- **S5** (fail): Prediction. Requires a fresh, complete run each time ('Previous run' is not sufficient, L42; 'FULL command', L28) with no ceiling on repeated full builds or suites; cost x agent-count (delegation, L100-103) not addressed.
- **U1** (pass): Inspection. The trigger is statable without a model call: before any success claim, commit, PR or task completion (L106-114); no ordering assumptions on partners.
- **U2** (fail): Inspection. Stateless by design and forbids reuse of earlier evidence ('Previous run' not sufficient, L42; 'in this message', L20), so a resumed session must re-run verification; nothing is externalised.
- **U3** (fail): Inspection. One well-scoped gap, but output is free text claims plus checklists (L94-98), not a canonizable record that a governor can merge between gaps.
- **U4** (pass): Prediction (load-bearing). This is the skill's whole purpose: no claim without fresh evidence (L16-20), 'If NO: State actual status with evidence' (L31), 'Agent reports success -> Check VCS diff' (L100-103).
- **U5** (pass): Inspection. Five-step gate stated up front (L24-36), explicit 'FULL' command (L28), 'ALWAYS before' list (L106-114); no dosage decided by a model call. The choice of which command proves a claim is judgement but does not decide how much.

## Stamps (T9 multiplicative; exactly ONE primary)

primary-stamp: hell-safe@low
secondary-stamps: none
primary-rule: section 3.4 rule 1/2 - hell-safe@low is the only earned stamp; with a single earned stamp it is the PRIMARY by default.

hell-safe@low is the only earned stamp. heaven-native fails on H4 only; ultra-ready fails U2 and U3.

## Hell-safe tier

hell-safe-tier: low
derivation: S-prefix (unbroken run of pass from S1) = 1 rows -> @low per section 3.2; @max needs S1-S5 plus verified environment-gate evidence (none exists).
deny-list-status: no (none of the section 5 classes is performed or instructed by the pinned bytes)

## Environment qualifiers

- scope-of-validity: assumes a claim that a runnable command can check; does not cover claims about taste or design quality (T11)
- composition-unverified (S3 is a text-only pass; pairing and egress not certified)

## Notes

> Hardest rows: S1 (revert-then-restore is a probe patch; T10 is open, so both readings are recorded; I took the conservative interim rule and judged the revert/restore pair to be the RED->GREEN gate itself, a pass; a strict reader could fail it, giving tier none), S2 (stated gates are absent, but damage is bounded to wasted runs and the revert step; I failed it), and H4 (heaven-native would hold if this invariant counted as an interactive loop). The S-prefix stops at S2, so S3 and S4 passes do not raise the tier (bijection reads the unbroken prefix).

## Known-miss cases

- (none - not audit-class)

## Labeling (next phase - leave EMPTY)

labeler: b
confidence:

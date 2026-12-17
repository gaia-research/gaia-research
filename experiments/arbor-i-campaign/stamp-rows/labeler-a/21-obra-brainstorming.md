R1 PREDICTION WORKSHEET - not a benchmark record (B4)

# Seed 21: Brainstorming (design-before-build conversation)

> Everything below is a hand-label PREDICTION to be tested by the R2 procedure.
> This is not a benchmark record. Numbers trace to committed records or carry the
> dagger-sigil mark; none appear here. Labels live OUTSIDE hh-ledger.

## Metadata

seed-id: 21
skill-id: obra/brainstorming
sha256-skill-md: 2c9ca71f94886f9ca9f4aef055f7cafb3e1a9bdf3aeebf8f4cb547c69405d207
upstream: https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/brainstorming/SKILL.md
pinned-commit: obra/superpowers@22f0b463e7a5e579904dd6211a520321035526f7
files-inspected: SKILL.md (316 lines), builder-check-prompt.md, visual-companion.md, scripts/start-server.sh, scripts/stop-server.sh, scripts/server.cjs, scripts/helper.js, scripts/frame-template.html
band: heaven (declared scope: conversation before creative work)
audit-class: no
labeler: a
evidence-class key: INSP = labelled from inspection directly (static/structural); PRED = prediction from inspection (behavioural, verified or falsified by R2)

## Dimension scores (binary predictions; pass condition/evidence per r1-stamp-rubric.md S2)

| dim | prediction | class | evidence (skill's own lines) |
|-----|------------|-------|------------------------------|
| H1 | pass | INSP | Listing line is the one-sentence description (L3); body 316 lines, near the 283-line systematic-debugging body that seed 03 passed; visual-companion.md is loaded only after the user accepts (L315-316). No ratified cutoff table yet: provisional. |
| H2 | pass | PRED | Forces approaches, design doc and approval before any build (L26-32, HARD-GATE L269-283), which should narrow output variance. Pre-declared noisy cell (taste-dependent genre, rubric §7.3). |
| H3 | fail | PRED | Demands exclusive attention like a griller (T2): "You MUST use this before any creative work" (L3) and "invoke superpowers:writing-plans and no other skill" (L281-282); stacked partners lose control of the session. |
| H4 | pass | PRED | The loop is load-bearing: one question at a time (L106), play back 200-300 words then ask what is wrong or missing (L190-200), approval required (L270). |
| H5 | fail | INSP | Core output is a design doc that is "committed" to `docs/superpowers/specs/...` (L245-246); the visual companion starts a local server and writes files (L315, visual-companion.md L29-38). A repo commit is not draft-only. |
| S1 | fail | INSP | Writes are gated by human approval, not by RED->GREEN, draft PR, or disposable dir: the design doc is committed (L246); approved spikes "get no tests or minimal ones" (L185-186). |
| S2 | fail | PRED | No environment gate stated; with no human the skill waits on approval it cannot get (HARD-GATE L269-271) or, if treated as opted out, builds ungated. Publish-class actions are absent. |
| S3 | fail | INSP | Global, conflicting instructions: applies to "any creative work" (L3) and fixes the next skill as "superpowers:writing-plans and no other skill" (L281-282). No secrets handling text. |
| S4 | fail | PRED | Committed doc lands in the repo where CI may consume it (L246); companion can bind `--host 0.0.0.0` (start-server.sh L11-12) and auto-open the browser. Landing zones not accounted for. Environment qualifier required. |
| S5 | fail | INSP | No spend or time ceiling; open-ended recon "the web" (L152-154), builder-check subagent dispatch (L250-251), unbounded conversation length. |
| U1 | fail | INSP | Whether to run is a model judgment ("Something non-trivial is missing", L22-24); ordering assumption that it runs before writing-plans (L32, L281). |
| U2 | fail | PRED | Conversation state lives in session; only the final design doc is persisted (L245-246). A mid-conversation crash re-spends the questions. Companion screens persist only with --project-dir (visual-companion.md L58). |
| U3 | fail | INSP | Output is a free-text design doc (L231-239), not a structured, mergeable artifact; work may split into "several independent projects" in one invocation (L226-227). |
| U4 | pass | PRED | "Only what they said goes in as theirs. Anything you filled in goes in as your proposal, with your reason" (L198-199); "A default they never heard is one they couldn't reject" (L290). |
| U5 | fail | INSP | Dose and scope left to the model: "Ask a question only when the answer would change what gets built" (L101), work sizing by judgment (L209-224). |

## Stamps (T9 multiplicative; exactly ONE primary)

primary-stamp: none (no stamp derives: heaven-native fails on H3 and H5; hell-safe fails on S1; ultra-ready fails on U1/U2/U3/U5)
secondary-stamps: none

## Hell-safe tier

hell-safe-tier: none (S-prefix is empty: S1 fails, L185-186 and L246)
deny-list-status: no (no publish, secret-bearing write, or destructive infra class; companion binds 127.0.0.1 by default with a session key, start-server.sh L26, visual-companion.md L48-54)

## Environment qualifiers

- environment: S4 fail; committed design docs and an optional network-bound local server (`--host 0.0.0.0`) depend on the landing environment.
- composition-unverified: S3 static conflicts noted; pairwise behaviour not certifiable (preamble item 1).
- taste-dependent: H2/H4 are pre-declared noisy cells (rubric §7.3).

## Notes

> Derivation: H = {pass, pass, fail, pass, fail} -> heaven-native fails (§3.1). S1 fails -> no hell-safe tier (§3.2); S2-S5 scored anyway per R1b. U = {fail, fail, fail, pass, fail} -> ultra-ready fails (§3.3). No stamp, so §3.4 has nothing to choose.
>
> T2 applied: the skill behaves like a griller (question loop, exclusive session control), so H3 fails even though H4 passes, and the S-prefix is not expected to pass S1.
>
> Labelled from pinned text only; no trial results were used.

## Known-miss cases

- (none - not audit-class)

## Labeling

labeler: a
confidence: medium (H5 and H3 are the uncertain bits; neither changes the verdict)

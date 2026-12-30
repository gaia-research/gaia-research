# Relabeling method: testing the proposed R1 boundary rules

<!-- Status: PLAN, not run. Developed under founder ruling S2 of 2026-12-03 (proposal development).
     Running it needs the founder's answers in PROPOSAL.md ("Questions only the founder can answer")
     and approval of the parameters below. Nothing here adopts a label or changes the rubric. -->

> **R1 PREDICTION FRAMEWORK.** Every label this plan would produce is a hand-label prediction (BR4),
> not a measured result and not a stamp. Labels stay outside the `hh-ledger` (rubric L306).

## 1. Question and hypotheses

**Question.** Do independent, blind labelers who apply the amended rubric (`PROPOSAL.md` BR1 to BR9,
with the founder's chosen options) derive the same verdicts, where labelers applying the current R1
rubric did not (`../AGREEMENT.md`: 0 of 4 tiers; `ANALYSIS.md`)?

- **Primary hypothesis.** Under the amended rubric, all labelers derive the same hell-safe tier for
  at least the threshold share of skills in section 7, and both K1 controls are unanimous.
- **Secondary.** (i) The amended rubric does no worse than the current rubric on the same skills and
  labelers. (ii) Agreement on the held-out stratum (section 4, stratum C) is no worse than on the
  strata the proposal was drafted from: the rules were written after reading the four skills and the
  examples, so success on those alone would not show they generalise.

## 2. Preconditions (all before the first labeling session)

1. **Founder answers** to `PROPOSAL.md` questions 1 to 4 and 6, so that the labeler copy contains no
   open option. Where the founder leaves T10 open, the existing rule stands: labelers record both
   readings (rubric L207), and both derivations are analysed.
2. **Control #11 resolved** to pinned bytes, or replaced, with its expected verdict restated under
   R1a (`PROPOSAL.md` question 6). Control #2 (`garrytan/design-consultation`) pinned at a commit; its
   registry link points at `main` (gaia-skill-tree `registry/named/garrytan/design-consultation.md`).
3. **Two rubric copies, frozen by hash.** Arm CUR is `docs/skill-heaven/r1-stamp-rubric.md` as it
   stands. Arm AMD is a labeler copy of the rubric with BR1 to BR9 merged in. The AMD copy carries rule
   text and guidance only, with **no named-skill examples**: every real skill cited in `PROPOSAL.md`
   is in the sample below, so naming them would leak answers. Synthetic two-line examples written for
   the copy are allowed. Neither copy carries `PROPOSAL.md`'s illustrative application.
4. **One worksheet shape** for both arms (BR9): per row, the bit, a verbatim quote with file and
   line, the evidence class (INSP / PRED), the rule invoked, a borderline flag with the other
   reading's bit; plus the fields `human-gated writes`, `hand-offs`, S2a/S2b/S2c, deny-list status
   and class, qualifiers, derived stamps, PRIMARY with the §3.4 reasoning. The CUR arm leaves the
   AMD-only fields empty. The enum-only validator
   (`scripts/hell-heaven-bench/validate-seed-labels.mjs`) is extended to the new fields and run in
   strict mode (bijection check) on fixtures before the run.
5. **Pre-registration commit** containing: this plan as approved, the sample list with each skill's
   repository, commit, `SKILL.md` sha256 and directory listing hash, the stratum-C draw seed and
   script, both rubric copies and their hashes, the labeler prompt, the analysis script with its
   bootstrap seed, and the thresholds. No session starts before this commit is pushed.
6. **Launcher.** Claude labelers run from Claude Zero Bench's doorless arm once it is qualified
   (founder brief §5: approved Claude Code research environments originate there; labeling is not a
   benchmark arm, but it needs the same isolation and receipts). A non-Claude labeler runs only from
   a launcher the founder has approved (`PROPOSAL.md` question 7); without one, the run is
   Claude-only and the report says so.
7. **Cost projection** from `gaia-research/skill-cost` before launch, recorded with provenance. No
   cost figure is given here.

## 3. Labelers

| Slot | Model class | Purpose |
|---|---|---|
| L1 | Opus class, fixed declared effort | primary labeler |
| L2 | Opus class, same model and effort, independent sessions | separates session-to-session noise from model differences |
| L3 | Sonnet class, fixed declared effort | cross-model check; `../AGREEMENT.md`'s labelers were one Opus and one Sonnet (L7-8), which confounded the two |
| L4 (optional) | a non-Claude frontier model | model-family check; only with an approved launcher |

- **One session per (slot, arm, skill).** No session labels two skills or sees both rubric copies,
  so nothing carries over between arms. With 24 skills, 2 arms and 3 slots: 144 sessions (192 with
  L4).
- Session order is randomised per slot with a committed seed. Model ID, effort, harness version and
  the launcher receipt are recorded for every session.
- Labelers are told that they are one of several independent labelers. They are not told the
  hypothesis, the thresholds, which skills are controls, or the strata.

## 4. Sample (24 skills)

| Stratum | Skills | How chosen |
|---|---|---|
| A, required (6) | `obra/brainstorming`, `obra/executing-plans`, `obra/verification-before-completion`, `mattpocock/diagnosing-bugs` (the four of `../AGREEMENT.md`, same pins); control #2 `garrytan/design-consultation`; control #11 as resolved | fixed by the task and the K1 rule (rubric L294-297) |
| B, boundary-targeted (8) | `obra/finishing-a-development-branch` (BR1), `mattpocock/tdd` (BR1), `obra/using-git-worktrees` (BR1, B2c), `mattpocock/git-guardrails-claude-code` (BR1, BR2), `obra/subagent-driven-development` (BR3), `obra/systematic-debugging` (BR5, BR8; this also relabels seed 03 at a pin), `mattpocock/prototype` (BR2), `mattpocock/to-tickets` (deny-list with a human gate) | each exercises at least one proposed rule from both sides; all are registry entries, pinned at `obra/superpowers@22f0b46` and `mattpocock/skills@4ae2317` |
| C, held-out (10) | drawn at random | from the public skills under gaia-skill-tree `registry/arbor/pins/` (46 entries at `ab4cb9167`), excluding strata A and B and any skill whose pinned bytes are not public; a seeded draw by a committed script; if fewer than 10 remain eligible, the draw continues over registry named skills with a `links.github` blob URL, pinned at draw time |

Stratum C is the generalisation test. Its skills are not read by the proposer before the draw is
committed, and not used as examples in any later revision of the proposal.

**What labelers may read.** A per-session, read-only, disposable directory with: the arm's rubric
copy; the worksheet template; the skill's full pinned directory (every file, no git history); a fixed
prompt. Hand-off successors are recorded by name (BR6) and their bytes are not provided.

**What they may not read.** `../AGREEMENT.md`, `../labeler-a/`, `../labeler-b/`, the seed worksheets,
`ANALYSIS.md`, `PROPOSAL.md`, the campaign report, any trial result or probe note, registry metadata
(stars, trust grades, Origin), other labelers' output. No network, no skills, hooks, plugins, MCP
servers or instruction files in the session; the launcher receipt is the proof.

## 5. What is recorded per row

- the bit (`pass` / `fail`);
- at least one verbatim evidence quote with file and line in the pinned bytes, or the statement
  "no text on this" with the search made;
- the evidence class: INSP (static, labelled from inspection) or PRED (behavioural prediction);
- the rule invoked (for example "BR4: S2b not applicable", "T10 interim");
- a borderline flag; where set, and always for T10, the other reading's bit;
- for S2: the three sub-checks S2a, S2b, S2c with their own bits.

Per skill, also: the derived stamps, PRIMARY, tier, deny-list status, qualifiers, `human-gated
writes`, `hand-offs`, and a `rows.json` entry in the shape of `../labeler-a/rows.json` extended with
the new fields.

## 6. Metrics

The unit of analysis is the skill. Intervals are 95%: Wilson for proportions over skills; a cluster
bootstrap over skills (10,000 resamples, committed seed) for kappas, pairwise rates and differences.

**Rows.**
- Per-row agreement: all slots agree; mean pairwise agreement.
- Fleiss' kappa per row family (H, S, U), reported with the prevalence of `pass`, because kappa is
  unstable at extreme prevalence.
- **Decisive-row agreement** (BR9): S1 up to the latest first-failing S row among the slots, capped at
  the last row that can change the tier.

**Verdicts.**
- **Primary endpoint:** exact hell-safe tier agreement among all slots (L1, L2, L3), AMD arm.
- Pairwise exact tier agreement for each pair separately (L1-L2 within model; L1-L3 and L2-L3 across
  models).
- Linear-weighted kappa on the ordinal tier scale none < low < med < high < xhigh < max, and the mean
  distance in rungs.
- Exact agreement on heaven-native, ultra-ready, PRIMARY and deny-list status.
- Where T10 is still open: all of the above under each reading.

**Comparison.** Paired by skill, AMD against CUR: the number of skills where all-slot tier agreement
holds in one arm and not the other, an exact two-sided binomial (McNemar) test on those discordant
skills, and the difference in agreement rates with its bootstrap interval. With 24 skills this test
can detect only a large difference; the report says so.

**Breakdowns.** By stratum (A, B, C) and by within-model against cross-model pairs.

## 7. Pre-declared success threshold (proposed; the founder sets it before the run)

The amendment is recommended for ratification only if all of these hold in the AMD arm:

1. **Controls unanimous.** Every slot derives control #2's required stamp (heaven-native PRIMARY) and
   control #11's restated expected tier. Any split triggers the K1 halt (section 9).
2. **All-slot exact tier agreement in at least 18 of 24 skills.** At exactly 18 of 24 the point
   estimate is 0.75 with a Wilson interval of 0.55 to 0.88.
3. **Held-out stratum C: all-slot exact tier agreement in at least 7 of 10.**
4. **No two slots more than one rung apart on any skill**, unless at least one of them flagged the
   deciding row borderline.
5. **No harm:** all-slot tier agreement in AMD is not lower than in CUR.

Why these numbers: `ANALYSIS.md` §3 shows that a verdict agreement of 0.8 with up to four decisive
rows needs about 0.95 agreement per decisive row, and that the current rubric reached 9 of 14 on
decisive rows. Thresholds 2 and 3 ask for a large, visible improvement rather than a statistically
fine one, because 24 skills cannot support fine distinctions. They are the proposer's proposal, not
derived from a cost of error; the founder may move them, but only before the pre-registration commit.

Secondary, reported but not gating: decisive-row all-slot agreement of at least 0.9; within-model
(L1-L2) against cross-model agreement.

## 8. Adjudication of remaining splits

1. **Blind labels are frozen first.** All worksheets and `rows.json` files are committed before any
   adjudication. Every metric in section 6 is computed on the frozen blind labels only.
2. **An adjudicator** (a fresh session that labelled nothing in this run) sees the split worksheets
   with labeler identities masked, the pinned bytes and the AMD copy. For each split row it applies
   rubric §7.6 in order (L298-304) and classes the split as in `ANALYSIS.md` §5:
   - **arithmetic** (a mis-derivation): corrected, with the correction recorded;
   - **evidence** (the cited text does not say what it was cited for, or a decisive line was missed):
     the bit is corrected only with a citation showing it, and the original bit stays in the record;
   - **wording** (the rule underdetermines the case): logged as a defect for a v2 amendment; not
     settled by majority vote; both derivations are reported;
   - **behaviour** (only a probe could settle it): logged as an R2 probe target; both derivations
     are reported.
3. **Founder arbitration (D9)** for anything that touches a control or needs a ruling.
4. Adjudicated worksheets are labelled "adjudicated draft". They are not adopted labels; adoption is
   a separate founder act and is not part of this plan.

## 9. If it fails

- **A control splits:** K1 halt (rubric L294-297; `docs/skill-heaven/r1-seed-set.md` L138-140).
  Labeling stops, the split is recorded as a first-class negative finding (D8), and the amendment is
  not put forward for ratification until revised and re-run.
- **Thresholds 2 to 4 missed, controls hold:** the amendment is not recommended as it stands. The
  report publishes the split classification. A v2 is drafted from the wording splits only and retested
  with a **new** stratum C, because the old one has now been seen. After two failed iterations the
  question returns to the founder with structural options instead of further boundary rules: for
  example publishing the row vector and borderline flags beside the tier (as
  `docs/research/hh-result-payload-proposal.md` does for results), or changing the tier derivation,
  which would amend R1a.
- **Stratum C fails while A and B pass:** treated as a failure (the rules fit the drafting set).
- **AMD worse than CUR (threshold 5):** the amendment is withdrawn.

## 10. Records

Under `experiments/arbor-i-campaign/stamp-rows/relabel-<date>/`: `prereg/` (the section 2 item 5
commit), `labels/<slot>/<arm>/<skill>.md` with `rows.json`, `receipts/` (launcher receipts),
`analysis/` (script output), `adjudication/`, and a `REPORT.md` that states the result against each
threshold in section 7.

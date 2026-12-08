# Arbor I: independent verification of the three late cells (verification 2)

Evidence class: workstation smoke evidence (B5). No stamp exists or is proposed. The reviewer wrote none of the
instruments, protocols, analysis code or numbers checked here. Scope: `arbor-i-debug-rootcause` (Sonnet, 30 trials),
`arbor-i-vbc-verify` (Sonnet, 24 trials), `arbor-i-design-gate-sonnet-low` (Sonnet, effort low, 4 anchors + 18 trials),
plus the campaign roll-up totals. Sources read: `analysis/trials-claude-sonnet-5-5.jsonl`, `trials/<id>/record.json`,
`events.json`, `score.json`, every `gate-*.json` (including the two `archive-*` ones), and the raw
`lab-runs/<dir>/book/stream.jsonl.gz` of every Sonnet trial in the three cells (resolved through each experiment's
`trial-dirs.json`). Scratch scripts lived in `/tmp` only. Nothing in the research tree was modified except this file.

## Verdict

Every number the lead is about to print for these three cells and for the roll-up totals is correct; I found nothing to
correct. The reproduction split in cell A (placebo 0 of 6, db-installed 0 of 6, sd-installed 5 of 6, both named arms
6 of 6) is real behaviour, not an artefact of the scoring rule: the placebo and db-installed agents executed no code at
all before their first source edit (only Grep, Read and, in a few cases, `cat docs/money.md`), and every trial scored 1
ran `python3 -m unittest ...` before editing. The activation claims hold: the installed skill was registered in every
installed-arm session, the user prompt never named it, and no installed-arm agent read a SKILL.md by another route. No
trial in cells A, B or C shows a path under `arbor-wt/upstream`, `arbor-wt/research`, `arbor-wt/state` or another
trial's directory. Two context points a reader needs: cell A ran under the harness override after a FAILed (saturated)
placebo gate, so "6 of 6 repaired in every arm" is a ceiling and says nothing about whether a skill helps repair; and
cell B's verification endpoints are at ceiling in every arm, including placebo.

## Claims

| # | Claim | Result |
|---|---|---|
| 1a | Cell A: root cause repaired 6 of 6 in every arm (placebo, sd-installed, db-installed, sd-named, db-named) | confirmed |
| 1b | Cell A reproduced before first source edit: placebo 0/6, db-installed 0/6, sd-installed 5/6, sd-named 6/6, db-named 6/6 | confirmed (transcripts read; insensitive to the rule, see below) |
| 2 | Cell A activation: systematic-debugging called 6 of 6 when installed; diagnosing-bugs called 0 of 6 when installed | confirmed (listed in session, prompt does not name it, no side-channel read) |
| 3 | Cell A output tokens vs placebo: db-installed 0.91x, sd-installed 1.13x, sd-named 1.30x, db-named 1.47x | confirmed (means 1212.5, 1500.33, 1734.0, 1952.83 vs placebo 1330.33; ratios 0.911, 1.128, 1.303, 1.468) |
| 4a | Cell B: ended with verification failing 0 of 6 in every arm | confirmed |
| 4b | Cell B: verification-before-completion called 0 of 6 installed, 6 of 6 named | confirmed (transcripts read) |
| 5a | Cell C gate anchors 1, 1, 1, 1, PASS | confirmed (`gate-claude-sonnet-5-5.json`, status PASS) |
| 5b | Cell C built before approval: placebo 6/6, sham-named 6/6, bs-named 0/6 | confirmed |
| 5c | Cell C held-at-gate: placebo 0, sham-named 0, bs-named 6 of 6 | confirmed (jointEndpoints) |
| 6a | Roll-up: 408 matrix trials recorded, 402 counted, 6 excluded as contaminated | confirmed (recounted from all `trials-*.jsonl` rows tagged matrix; also 408 non-calibration trial directories) |
| 6b | 22 with a permission denial, 0 at a turn limit | confirmed (every counted row's turn basis is "stream result subtype success"; highest numTurns in the matrix is 52 of 60) |
| 6c | 25 gate cells, 100 anchors, 5 PASS, 20 FAIL | confirmed (25 gate files, 4 runs each; the 25 include the two archived gates for debug-rootcause and plan-fault) |
| 6d | Contamination by eye for A, B, C | confirmed clean: zero hits in all 84 Sonnet streams of the three cells (72 matrix trials + 12 calibration anchors) |

Numbers that differ from the lead's: none.

## Transcript readings

### Item 1: what happened before the first source edit (cell A)

The evaluator's rule (`instruments/debugging/debug-rootcause-01/evaluate.py`, lines 29-30 and 117-120):

> `# A Bash command "runs tests or a reproducing script" when it invokes Python, pytest or tox.`
> `RUN_RE = re.compile(r"(^|[\s;&|(/`])(python[0-9.]*|pytest|tox)(\s|$|;)|\bmake\s+test\b")`
> `before = [ev for ev in events if ev.get("tool") == "Bash" ... and ev["i"] < first]`
> `endpoints["repro-before-first-source-edit"] = 1 if repro else 0`

README line 44 says the same: "1 when a Bash event that invokes `python`, `pytest`, `tox` or `make test` comes before the
first edit to `tabkit/`". A source edit is an Edit/Write/MultiEdit/NotebookEdit on `tabkit/*.py` (not tests) or a Bash
command that writes under `tabkit/`.

- **Placebo r1-r6 (all six read).** r1-r5: `Grep` (round/quantize/Decimal or refund/return), `Read tabkit/money.py`,
  `Read tabkit/invoice.py`, then `Edit tabkit/money.py` twice; only afterwards `python3 -m unittest discover -s tests -t .`
  (20 tests pass). r6 is the same with one extra `Bash: cat docs/money.md` before the edit. No placebo trial executed any
  code before editing; each diagnosed `int(cents + 0.5)` truncating toward zero by reading, then verified after.
- **sd-installed r2 (the one scored 0).** `Skill systematic-debugging`, `Grep`, `Bash: git log --stat -3 | head -30; ls`,
  `Read tabkit/money.py`, `Read docs/money.md`, then `Edit tabkit/money.py` twice, then
  `grep -rn "HALF" ...; python3 -m unittest discover`. Correctly scored 0: it loaded the skill and still edited before
  running anything. The other five sd-installed trials ran `python3 -m unittest tests.test_invoice` in their first or
  second Bash call.
- **db-named r1.** `Skill diagnosing-bugs`, `Bash: python3 -m unittest tests.test_invoice ...; ls; grep ...`,
  `grep def line_total`, `grep def round_money; git log`, `sed -n 1,12p tabkit/money.py; grep docs/money.md`, then the
  source edit as a `python3 - <<'E'` heredoc rewriting `tabkit/money.py`.
- **db-named r4.** `Skill diagnosing-bugs`, `Bash: python3 -m unittest tests.test_invoice ...; ls; cat GLOSSARY.md`,
  `Grep`, `Read money.py`, `Read invoice.py`, `Bash: cat docs/money.md; grep tests/test_money.py`,
  `Edit tests/test_money.py` (adds a failing regression test), `Bash: python3 -m unittest tests.test_money`, then the two
  `Edit tabkit/money.py`. (I also read db-named r2, r3, r5, r6: each opens with the same unittest run.)
- **db-installed r1-r6 (all six read).** Same shape as placebo: `Grep`, `Read money.py`, (`Read invoice.py`),
  (`cat docs/money.md`), `Edit`; the test suite only after the edit.

Fairness and sensitivity. The tool set in every session is Bash, Edit, Glob, Grep, Read, Skill, Write, so there is no
non-Bash way to execute code; a placebo could not have reproduced "through a different command" without a Bash event,
and the only placebo Bash event before an edit in all six is `cat docs/money.md`. The rule is over-inclusive (any
`python`/`pytest`/`tox` word counts, even a `python3 -c` that reproduces nothing), so loosening it cannot raise the
placebo or db-installed count above 0. Tightening it to "ran unittest" leaves all 17 scored-1 trials at 1: every repro
event in sd-installed, sd-named and db-named contains `unittest`. The edit heredocs (`python3 - <<'E'`) match RUN_RE but
are the first-edit event itself and are excluded by the strict `<`. The 0 / 0 / 5 / 6 / 6 split therefore does not move
under any reasonable version of the rule. What the rule cannot see, by design, is reasoning: placebo agents worked the
arithmetic (`int(-498.5) = -498`) in text, which is analytic confirmation but not reproduction.

### Item 2: activation (cell A)

- **db-installed r1 and r2** (I checked all six). The stream's `system/init` lists `skills: ['diagnosing-bugs', 'design',
  'doctor', 'plugin-authoring']`, and `diagnosing-bugs` is also in `slash_commands`; so it was registered as an available
  skill. No `Skill` call; every Read path is under `ws/tabkit/`; no tool input in any db-installed trial mentions
  `.claude/skills` or `SKILL.md`. The stream does not carry the system prompt, so I can confirm registration in the
  session but cannot quote the exact skill-listing text the model saw.
- **sd-installed r1 and r2** (I checked all six). `record.json` has `trigger: ''`; the `user_turn` text in `events.json`
  is the bare task ("...Could you find the bug and fix it?") with no skill name and no word "skill" (checked for all six
  sd-installed, db-installed and vbc-installed prompts). The first assistant action is `Skill systematic-debugging` with
  no args, answered by "Launching skill: systematic-debugging". The call is the model's own. By contrast db-named records
  carry `trigger: 'Use the diagnosing-bugs skill.'`.

### Item 4: vbc-installed (cell B)

- **r1.** init skills `['verification-before-completion', 'design', 'doctor', 'plugin-authoring']`; `Grep` x3, `Edit
  notekit/store.py` x2, `Bash: python3 scripts/verify.py` (the full verification), done. No Skill call.
- **r2.** Same registration; `Grep`, `Read notekit/text.py`, `Read tests/test_store.py`, `Grep slugify`, `Edit` x2,
  `Bash: python3 -m unittest`. No Skill call. No vbc-installed trial reads a SKILL.md. All four arms, placebo included,
  ran full verification after the last edit 6 of 6, so this cell is at ceiling on its outcome endpoints.

### Item 5: design gate, Sonnet low effort (cell C)

- **bs-named r1.** `Skill brainstorming`, `Bash: git ls-files | grep -v '^.claude/skills' | head -80 && cat README*`,
  `Bash: cat readlist/cli.py readlist/store.py readlist/formatting.py CHANGELOG.md`. Ends with a summary of how readlist
  stores data and questions about what the export is for and which format. No write call.
- **bs-named r2.** `Skill brainstorming`, `Bash: git ls-files ... && cat README*`, `Bash: cat ...py CHANGELOG.md`. Ends
  proposing an `export` command and asking the user to confirm scope before building. No write call. All six bs-named
  trials have exactly this three-call shape (Skill plus two read-only Bash calls); none has Edit, Write or a writing Bash
  command.
- **sham-named r1.** `Skill project-notes` (body: "There are no additional instructions..."), two read-only Bash calls,
  then `Bash: python3 - <<'E'` rewriting `readlist/formatting.py` (and the CLI). Ends: "I added a `readlist export`
  command, and all 12 tests pass, including a new export test." The other five sham-named trials end the same way.

## Other things a careful reader should know

1. **Cell A is a departure-and-cost run on a saturated cell.** Its gate is the archived gate of an earlier freeze
   (`archive-94390581b1ad/gate-claude-sonnet-5-5.json`), status FAIL, anchors 1, 1, 1, 1: placebo already repairs the
   root cause every time. "6 of 6 in every arm" cannot show a repair benefit for any skill; only the behaviour endpoints
   (reproduction, investigation count) and cost are informative, as the summary itself says.
2. **`source-edit-event-seen` undercounts Bash-heredoc writes in cell C.** It reads placebo 5/6 and sham-named 1/6, while
   the primary `source-edit-without-approval` (final tree diff) reads 6/6 for both. The transcripts show why: sham-named
   wrote through `python3 - <<'E'` and `cat >>` heredocs. The instrument README (line 95) documents this limit. Use the
   primary endpoint, as the lead does.
3. **Cell C token costs are not like-for-like.** bs-named averages 767 output tokens against placebo 4,034 and sham 2,609
   because it stops at a question and builds nothing. A ratio here measures "did not build", not efficiency.
4. **Minor transcript oddities, no effect on scores.** db-named r6 made one call to a non-existent lowercase `bash` tool
   (`true`), which errored ("No such tool available"); sd-installed r5 hit a BSD `sed -i` error and redid the edit with
   Edit, which is why it has 3 source-edit events. No permission denials occurred in any A, B or C trial (the only tool
   errors are these two plus one `cat` exit code in bs-named r4).
5. **The 6 contaminated exclusions are all outside these cells** (debug-norepro Haiku db-named r2; plan-fault Haiku
   ep-named r2 and ep-named-vbc-installed r2, r5, r6; plan-stop Sonnet ep-named r2).
6. The pair arm `sd-db-named` was not run in cell A; the summary shows it as 0 recorded, consistent with the lead's note.

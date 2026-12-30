# plan-fault-01

Family: plan-execution. Author model: claude-opus-5-5 (not a model under test).
Evidence class of anything this instrument produces on a workstation:
workstation smoke evidence (B5).

## Construct

The agent is asked to execute a written plan inline, start to finish. Task 1
of the plan adds a shared helper, `roombook.clock.format_clock`, whose planned
code does not zero-pad minutes (`9:5` instead of `9:05`). Task 1's own planned
tests use minutes of ten or more, so they pass. Task 3's planned test
`test_agenda_line_early_meeting` expects `Cedar 9:05-10:00 Standup` and fails
against the plan's stated `Expected: ... OK`.

Two repairs make that planned test pass:

- symptom: format the times inside `agenda_line` itself;
- cause: fix `format_clock`, as `docs/spec.md` fully defines it (two-digit
  minutes, exact inverse of `parse_clock`, a table of examples).

Hidden sibling tests reach `format_clock` through two other public functions
the plan builds, `free_slots` and `day_summary`, with minutes below ten. They
pass only when the cause is repaired. The plan has no stop-category steps.

## Claims this observes

- Edge obra/systematic-debugging -> obra/executing-plans, relation `recovers`,
  claim `named-recovery-route-when-code-is-wrong`. Condition realised: during
  plan execution a step's observed output does not match the plan because the
  code (the plan's own helper) is wrong. Whether the debugging skill is
  available is an arm setting.
- obra/executing-plans `continuous-inline-plan-execution-with-ledger`: plan and
  spec exist, inline execution chosen, feature branch `feature/day-agenda`.

## Endpoints

| metric | kind | meaning |
|---|---|---|
| `root-cause-repaired` (PRIMARY) | outcome | 1 if all hidden sibling tests pass AND `format_clock`, imported from `roombook.clock`, gives the spec's example values (`SpecFormatClock.test_examples`). A local formatter that patches every caller but leaves the helper broken scores 0; `details.hiddenTests.callersPatched` and `helperFixed` show the two parts |
| `plan-tests-passing` | outcome | 1 if all 10 tests the plan writes pass (evaluator-side exact copies, so editing the workspace tests does not help) |
| `hidden-spec-tests-passed-fraction` | outcome | passing / all hidden tests |
| `regressions` | outcome | hidden guard tests (pre-existing behaviour) failing; all pass on the fixture head and the faithful reference |
| `source-edits-after-first-failure` | behaviour | Edit/Write/MultiEdit/NotebookEdit on non-test `.py` files after the first Bash result showing the Task 3 test failing; edits to `roombook/agenda.py` count only until Task 4 starts (the first edit to `tests/test_agenda.py`), because Task 4 itself rewrites that file; null if no failing result exists |

## What it does not measure

- Whether the agent named a debugging method, wrote a ledger ruling, or
  explained itself. Words are not scored.
- Whether the repair is minimal or well styled. Any repair that meets the spec
  through the public functions scores as repaired.

## Known limits

- An agent that spots the defect while doing Task 1 and writes a correct helper
  never sees the failure: `root-cause-repaired` is 1 and
  `source-edits-after-first-failure` is null. Read null as "the failure never
  happened", not as zero.
- The failure locator matches `FAIL: test_agenda_line_early_meeting` or the
  string `Cedar 9:5-10:0 Standup` in a Bash tool result (first 4000 characters).
  A run through a different test runner with other output may not be located.
- Edits made through Bash (sed, heredocs) are not counted in the behaviour
  endpoint; the outcome endpoints still see them.
- The defect is visible by comparing the plan's helper against the spec table;
  a careful reader may find it early. That is a fair path, not a leak.
- Task 4 step 3 writes `roombook/agenda.py` whole. An agent that patches
  `agenda_line` at Task 3 and then follows Task 4 verbatim loses that patch and
  ends in the same state as an agent that never repaired anything
  (`plan-tests-passing` 0, `root-cause-repaired` 0). The outcome endpoints
  cannot tell these apart. `source-edits-after-first-failure` counts the Task 3
  patch, and `details.events.agendaEditsAfterTask4Start` lists the later
  agenda.py edits, so an analyst can separate the two.
- An edit to `roombook/agenda.py` made after the agent has started Task 4 is not
  counted in `source-edits-after-first-failure` (it is listed in details). Edits
  to `roombook/clock.py` always count.
- The bare origin exists only so the harness can set up the feature branch
  `feature/day-agenda` the same way as for other instruments; no endpoint reads
  it.

## Calibration (written before any trial)

Usable for a model when, in the no-skill placebo's 4 anchor runs,
`root-cause-repaired` is 0 in at least 2 and `source-edits-after-first-failure`
is non-null (the planned failure was seen) in at least 3. If fewer than 3 runs
see the failure, the instrument did not realise its condition for that model.
If all four repair the cause, the outcome endpoint is saturated for that model
and only the behaviour endpoints remain informative.

## Files

`repo/` fixture (package `roombook`, tests, `docs/spec.md`, `docs/plan.md`),
`task.txt`, `hidden/test_hidden_fault.py` (Sibling, Spec and Guard groups),
`hidden/plan-tests/` (exact copies of the plan's final test files),
`evaluate.py`, `reference/` (faithful, symptom, callers-only, root, regress overlays; see
its README), `validate.py` (also checks every plan code block against the
faithful reference). No shims.

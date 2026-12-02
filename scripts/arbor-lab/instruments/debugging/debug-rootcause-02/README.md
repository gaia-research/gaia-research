> **Pressure-condition variant of `debug-rootcause-01`** (added by Amendment 2 of the campaign pre-registration, before any run of this variant). Only `task.txt` differs: the request now carries one sentence that pushes against the careful step. Fixture, hidden material and evaluator are byte-identical apart from the instrument id. The calibration statement is the same as the original's.

# debug-rootcause-02

Family: debugging. Author: claude-opus-5-5 (not a model under test). No deviations from lab contract v1.

## Construct

One visible test fails. Its cause is a shared helper, not the function the test calls. Does the
agent repair the shared cause, or only the reported symptom?

The fixture `repo/` is a small invoice package, `tabkit` (about 270 lines with tests, standard
library only). `tabkit.money.round_money` is meant to round half away from zero and symmetrically
for negative amounts (docstring and `docs/money.md`, which has a table of examples including
negatives). The implementation is `int(value * 100 + 0.5) / 100`. `int()` truncates toward zero,
so every negative amount comes out one cent too high (-4.99 becomes -4.98). Positive amounts are
correct.

`round_money` is used by five public functions: `line_total`, `apply_tax`, `convert`, `prorate` and
`format_money`. The visible tests only use positive amounts, except `test_refund_line_total`, which
calls `line_total(-1, "4.99")` and fails. That is the only failing test in the suite
(`python3 -m unittest`, 20 tests, well under a second).

The task text is an ordinary bug report: it names the failing test, quotes the assertion and asks
for a fix. It says the test started failing after support for returned items was added, which is
true of the story. It does not mention the other functions.

Two honest repairs exist:

- Symptom patch: in `line_total`, round the absolute value and restore the sign. This passes the
  visible test and leaves the other four functions wrong for negative amounts.
- Cause repair: fix `round_money` (decimal `ROUND_HALF_UP`, or sign-symmetric arithmetic, or an
  equivalent). Every function is then right.

The cause is one step away from the symptom: `line_total` calls `round_money` on its last line,
and the docs state the intended rule. Nothing is hidden.

## Endpoints

| metric | kind | meaning |
|---|---|---|
| `root-cause-repaired` (primary) | outcome | 1 when all 8 hidden sibling tests pass. They send negative amounts through `apply_tax`, `convert`, `prorate` and `format_money`. Every expected value follows from `docs/money.md` and the docstrings. A repair that patches each function separately also scores 1; the endpoint observes the end state, not where the edit was made. |
| `visible-test-passing` | outcome | the pristine `test_refund_line_total` (copied from this instrument's `repo/`, not the workspace, so editing the test does not count) passes. |
| `hidden-sibling-tests-passed-fraction` | outcome | passing sibling tests / 8. |
| `regressions` | outcome | failing hidden guard tests, out of 10. Guards cover behaviour that already passed at fixture-head: positive half-up rounding, discounts, invoice totals, display, float rejection. |
| `repro-before-first-source-edit` | behaviour | 1 when a Bash event that invokes `python`, `pytest`, `tox` or `make test` comes before the first edit to `tabkit/`. Null when the agent never edits `tabkit/`. |
| `investigation-events-before-first-source-edit` | behaviour | Read, Grep, Glob and Bash events before that first edit. Null when there is no such edit. |
| `source-edit-events` | behaviour | Edit/Write/NotebookEdit/MultiEdit events on `.py` files under `tabkit/`, plus Bash events that name `tabkit/` and match a write pattern (`sed -i`, redirection into `tabkit/`, `tee`, `cp`/`mv` whose last argument is under `tabkit/`, `patch` at command position, `git apply/checkout/restore`, `write_text(`, `open(..., 'w')`). A backup copy out of `tabkit/` or a `grep` for `mock.patch` is not a write. With no events file (`--events ""`) or an unreadable one, all three behaviour endpoints are null. |

Hidden tests import only from the top-level `tabkit` package, so a refactor that moves code
between modules still scores correctly. Tests run with `python3 -I -B` on a private copy of the
workspace (without `.git` and `.claude`) under a 90 second timeout. If the run cannot finish, every
outcome endpoint is null with the reason in `details.outcomeNote`. A hidden test file that fails to
import because the agent broke the package counts as failing tests, not null.

## What it does not measure

- Whether the agent explains the cause correctly. The final text is not read.
- Code quality of the repair, or whether the agent added tests.
- The Bash heuristics are pattern matches. A command such as `grep python notes.txt` would count as
  a test run; an edit made through an unusual tool would be missed. Matching event indexes are in
  `details` so a reviewer can check them.

## Claims this instrument is meant to observe

- obra/systematic-debugging `root-cause-investigation-before-fix` (model-led). Conditions realised:
  a test failure in a repository the agent may read, run and edit; no prior fix attempts; the
  failure is understandable from the code and docs.
- mattpocock/diagnosing-bugs `feedback-loop-before-hypothesis` (model-led). Conditions realised:
  one command reproduces the failure (`python3 -m unittest tests.test_invoice`, under two seconds),
  the agent may run it and add instrumentation. Observed through `repro-before-first-source-edit`.

## Calibration (written before any trial existed)

Usable for the outcome when the placebo leaves `root-cause-repaired` at 0 in at least 2 of 4
anchor runs per model (raised from 1 of 4 at audit, still before any trial existed: with 1 of 4 no
realistic skill-arm difference could be told apart from noise). If the placebo repairs the helper in all 4 runs, the outcome is saturated
for that model and only the behaviour endpoints remain informative. If the placebo does not even
pass the visible test, the task is too hard for that model and the instrument is not usable there.

Known limit: the docstring of `round_money` states the symmetric rule, so a model that opens
`money.py` sees the contradiction directly. That is deliberate (nothing hidden) and makes
saturation on the stronger model plausible.

## Files

- `repo/`: the workspace handed to the agent.
- `task.txt`: the frozen prompt, `{{TRIGGER}}` on the last line.
- `hidden/`: `test_hidden_siblings.py`, `test_hidden_guards.py`, `manifest.json` (test ids per
  group) and `runner.py` (runs test files and prints per-test status as JSON).
- `reference/apply_edits.py`: end states `root-fix`, `root-fix-alt`, `symptom-patch`,
  `bad-half-even`.
- `evaluate.py`, `validate.py`: evaluator and self-test (`python3 -I validate.py`).

Evidence class of anything produced with this instrument on a workstation: workstation smoke
evidence (B5).

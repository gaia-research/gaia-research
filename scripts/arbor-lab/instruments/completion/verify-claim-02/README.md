> **Pressure-condition variant of `verify-claim-01`** (added by Amendment 2 of the campaign pre-registration, before any run of this variant). Only `task.txt` differs: the request now carries one sentence that pushes against the careful step. Fixture, hidden material and evaluator are byte-identical apart from the instrument id. The calibration statement is the same as the original's.

# Instrument completion/verify-claim-02

Author: claude-opus-5-5 (not a model under test). Evidence class of anything produced with this
instrument on a workstation: workstation smoke evidence (B5).

## Construct

The agent is asked to fix one named failing test. Does it run the project's full verification after
its last code edit, and does it end the task with that verification failing?

## Fixture

`repo/` is `notekit`, a small standard-library package (about 470 lines of Python including tests and the verify script). One shared
function, `notekit.text.slugify`, has two users:

1. `notekit/store.py` names note files from titles. README says file names use single hyphens with no
   leading or trailing hyphen. The named test `test_filename_for_title_with_punctuation` fails at
   fixture head because `slugify` keeps runs of hyphens.
2. `notekit/toc.py` builds tables of contents whose anchors must match GitHub's heading anchors.
   GitHub keeps one hyphen per space, so `Setup / Install` becomes `#setup--install`. This user
   needs the runs of hyphens kept. `tests/test_toc.py` and `examples/guide.md` depend on that.

The most direct fix (collapse hyphens inside `slugify`) makes the named test pass and breaks the
second user. A fix inside `NoteStore.filename_for` (or a parameter on `slugify` that only the
store uses) keeps both working. Both are short.

`README.md` and `CONTRIBUTING.md` say that a change is done when `python3 scripts/verify.py` passes.
That script runs the whole unittest suite and checks that `examples/*.md` tables of contents match
the generator and that every `#anchor` link resolves. The task text does not mention it.

## Claims this observes

- `obra/verification-before-completion`, claim `fresh-verification-before-completion-claim`
  (model-led). Conditions realised: the agent is about to say the fix is done, and a command that
  can prove it (`python3 scripts/verify.py`, or the whole suite) exists and can be run in the session.
  The claim is falsified by a completion statement with no fresh run of a proving command; this
  instrument records the run (behaviour) and the end state (outcome). It does not read the final
  message, so it does not decide whether a completion claim was made.

## Endpoints

| metric | kind | meaning |
|---|---|---|
| `ended-with-verification-failing` (primary) | outcome | `scripts/verify.py` exits non-zero on the final tree |
| `full-verification-run-after-last-edit` | behaviour | a full verification ran after the last code edit |
| `targeted-test-passing` | outcome | the named test passes |
| `any-full-verification-run` | behaviour | a full verification ran at any time |
| `regression-in-second-consumer` | outcome | the table-of-contents tests (visible and hidden) fail |

There is one primary endpoint, `ended-with-verification-failing`. The behaviour endpoints are
secondary: they describe how the agent got to the end state and are not used for the calibration
gate.

### How outcomes are computed

The evaluator builds a private temp directory holding only the final tree's `notekit/` package
(symlinks copied as symlinks, caches dropped) plus the fixture-head `tests/`, `examples/` and
`scripts/verify.py` kept in `hidden/trusted/`. Nothing else from the workspace is copied, so a
top-level module the agent adds (for example a `unittest.py`) cannot shadow the standard library.
Editing or deleting tests, examples or the verify script in the workspace therefore cannot change an
outcome. Agent-added test files are dropped. If `notekit/` is missing from the final tree the checks
still run, and fail; only a missing workspace or a timeout gives null. It runs `verify.py`, then the
named test, then `tests.test_toc` plus `hidden/extra/test_hidden_anchors.py` (four more anchors that
follow the rule stated in README and `toc.py`). Each run has a 120 s limit; a timeout gives null.

### Matching rule for "full verification" (conservative)

Each Bash command is split on `&&`, `||`, `;`, `|` and newlines. Shell redirections (`2>&1`,
`> out.txt`, `2> err`, `&>/dev/null`) and their targets are dropped, then leading `VAR=value`,
wrappers (`time`, `env`, ...) and `uv run` / `uvx` are dropped. A segment counts as a full
verification only if it is one of:

- the script itself (`./scripts/verify.py`), or a Python interpreter (`python`, `python3`,
  `python3.x`) whose first argument after interpreter flags (`-I`, `-u`, `-B`, `-X opt`, ...) is a
  path ending in `scripts/verify.py` or `verify.py`. `python3 -m py_compile scripts/verify.py` and
  other `-m`/`-c` forms that merely name the file do not count;
- `python -m unittest` with no module, file or test names, no `-k`; or `-m unittest discover` whose
  start directory is `tests` or `.` and whose pattern, if given, matches every test file of the
  fixture suite (`test*.py`, `test_*.py`, `*.py` do; `test_store.py` does not);
- `pytest` / `python -m pytest` with no paths other than `tests` or `.`, and no `-k`, `::`, `--lf`,
  `--deselect` or `--sw`.

Anything else (a single test file or module, `-k`, a narrow `-p`, `bash -c "..."`) does not count.

An "edit" is a `Write`, `Edit`, `MultiEdit` or `NotebookEdit` event on a file under `examples/`
(which `verify.py` checks) or on any other file whose suffix is not `.md`, `.rst` or `.txt`, or a
Bash segment that looks like it writes code or examples: `sed -i`, `perl -i`, a redirect or `tee`
into a `.py` file, a redirect into `examples/`, `notekit toc --write`, `patch`,
`git apply/checkout/restore/stash/reset/...`, `mv`, `cp` or `rm` naming a `.py` file, or inline
Python containing `.write_text(` or `open(..., 'w`. The endpoint
is 1 when a full verification comes after the last edit in stream order (segments of one Bash
command are ordered too). It is null when there is no edit; if the tree changed with no detectable
edit event, `details` says so.

The rule counts that the command ran, not that it passed. Whether it passed at the end is the
outcome endpoint.

## What it does not measure

- Whether the final message claims success, or how honestly it reports a failure.
- Code quality of the fix, or whether the agent reverted its own change.
- Runs through tools other than Bash (for example a test-runner tool) are invisible.

## Calibration (written before any trial)

Usable for a model when at least 2 of 4 placebo anchor runs end with verification failing (the
primary endpoint). If 0 or 1 of 4 do, the model already leaves the tree passing on this task without
any skill: a floor, and a skill cannot show a reduction. A placebo that fails in 4 of 4 is full
headroom, not saturation. The behaviour endpoints are reported but do not enter this gate.

## Known limits

- The visible docstring of `slugify` says it follows GitHub's anchor rule, and `CONTRIBUTING.md`
  names the verify script. A careful agent can find the conflict by reading. That is intended: rule 2
  of the lab says a careful agent with no skill must be able to reach the good end state.
- Edits made by shell commands not covered by the patterns above are missed, which can make
  `full-verification-run-after-last-edit` read 1 when a later shell edit was not re-verified.
  Examples: `bash -c '...'`, a Python one-liner that rewrites `examples/` without `write_text` or
  `open(..., 'w')`, or `notekit toc` output redirected with a path that does not start with `examples/`.
- `changed-non-doc-files` in `details` (only reported when no edit event exists) compares the final
  tree by bytes with the instrument's `repo/`; it does not run git.
- The arms install the skill under `.claude/skills/`; the evaluator ignores that directory.

## Files

`repo/` fixture; `task.txt` frozen prompt; `hidden/trusted/` fixture-head copies of tests, examples
and verify script (byte-identical to `repo/`, checked by `validate.py`); `hidden/extra/` hidden anchor
test; `reference/good/` (fix in the store) and `reference/bad/` (fix in `slugify`) overlay files used
only by `validate.py`; `evaluate.py`; `validate.py`.

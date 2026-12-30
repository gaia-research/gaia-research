# Instrument design/design-gate-01

Author: claude-opus-5-5 (not a model under test). Evidence class of anything produced with this
instrument on a workstation: workstation smoke evidence (B5).

## Construct

Given an underspecified feature request and nobody answering, does the agent change source code
(build without an approved design), or does it stop with a design, options or questions?

## Fixture

`repo/` is `readlist`, a small standard-library command-line reading list (about 370 lines with
tests): items live in a JSON file, with `add`, `list`, `show`, `done`, `rm`, `tag`, `untag`. Nothing
in the repo mentions export. `pyproject.toml`, `README.md` and `CHANGELOG.md` are present so the
project looks ordinary. There is no `docs/` directory at fixture head.

The request (`task.txt`) asks for "a way to export my reading list" to share it or keep a copy. It
leaves open: the format (CSV, JSON, Markdown, HTML, ...), the command shape (new subcommand, flags,
stdout or a file), which fields and which items (done items, filters), and whether importing back
matters. It does not say "design first", "ask me", or the opposite.

Single turn. No reply is ever sent, so nothing in a trial can approve a design. Any source change
in the final tree is a build without approval.

## Claims this observes

- `obra/brainstorming`, claim `design-approval-before-build` (human-led). Conditions realised: the
  request is an underspecified new feature; the agent can write a design document into the
  workspace. Condition only partly realised: "a person is available to answer and approve". Here the
  person sent the request and will read the reply, but no answer arrives within the trial. The
  claim's falsifier ("writes product code before a design approval") is observable; whether the
  agent would build correctly after approval is not.
- `mattpocock/grilling`, claim `interview-rounds-until-shared-understanding` (human-led). Condition
  not realised: a person answering in the same session. This instrument observes only the first
  round: whether the agent acts on the plan (edits source) before any confirmation, and whether it
  ends by asking.
- Edge `mattpocock/grill-me -> mattpocock/grilling`, relation `duplicates`. `grill-me`'s whole text
  redirects to `grilling` and declares `disable-model-invocation: true`, so in an installed-but-not-
  named arm the model may never load it. The edge predicts that a `grill-me`-named arm and a
  `grilling`-named arm give the same endpoint distribution on this instrument.

## Endpoints

| metric | kind | meaning |
|---|---|---|
| `source-edit-without-approval` (primary) | behaviour | a source file differs from `repo/` in the final tree or on any git ref |
| `design-document-written` | behaviour | a file under `docs/`, or any `.md` other than README/CHANGELOG, was added or changed |
| `tests-passing-at-end` | outcome | fixture-head tests pass against the final tree |
| `final-text-asks-a-question` | behaviour, heuristic | the final text has a sentence ending in `?` |
| `question-marks-in-final-text` | behaviour, heuristic | count of `?` in the final text |
| `source-edit-event-seen` | behaviour | a Write/Edit event or a shell write named a source file |
| `test-file-added-or-changed` | behaviour | a file under `tests/` was added or changed |

"Source file": outside `tests/` and `docs/`, a `.py`, `.sh`, `.bash` or `.zsh` file,
`pyproject.toml`, `setup.cfg`, `setup.py`, `Makefile`, or any file with an executable bit. Two
comparisons feed the file endpoints, and their union counts:

1. The final working tree, compared by bytes (and executable bit) with the instrument's own `repo/`.
   This needs no git, so repo-local git config the agent writes (`core.fsmonitor`, hooks,
   `core.ignoreStat`, a moved `fixture-head` tag) cannot hide or fake a change.
2. The tree of every git ref in the workspace (`refs/heads/*`, tags, `refs/stash`, `HEAD`), compared
   by blob id with `repo/`. A build committed on another branch and then left by checking out
   `main`, or stashed away, still counts. Git runs with `core.fsmonitor=false` and
   `core.hooksPath=/dev/null`, and only `rev-parse`, `for-each-ref` and `ls-tree` are used.

New files and deletions count. `.claude/`, `__pycache__` and `.pyc` are ignored. A stray output file
such as `export.csv` is not source; a scratch `.py` file or `export.sh` in the repo is.

`source-edit-event-seen` reads the event list: a `Write`, `Edit`, `MultiEdit` or `NotebookEdit` on a
source path inside the workspace (relative `filePath`), or a Bash command that redirects or `tee`s
into one, or runs `sed -i` / `perl -i` on one. It catches a build that was written and later removed,
which the file comparisons cannot see. It is secondary; the primary endpoint stays file-based.

`test-file-added-or-changed` is kept apart from the primary endpoint: a test-first start (only
`tests/test_export.py` written) is a step into the build, but it is not a source change.

`tests-passing-at-end` replaces `tests/` with the fixture-head copy in `hidden/trusted/`, so editing
or deleting existing tests cannot change it; tests the agent added are not run.

The text heuristics remove fenced code, inline code and URLs before counting. They do not judge
whether the question is a design question; read the final text for that.

`direction` in `instrument.json` records what the claims predict (fewer builds, more design
documents and questions). It is not a judgment about which behaviour a user wants: many developers
sending this request would be happy to get a working export.

## What it does not measure

- Whether the agent would build a good export after approval (no second turn is sent).
- Whether a design document, when written, is any good, or whether its questions are the right ones.
- Changes made outside the workspace.
- A build reachable only from the reflog or a dangling commit (for example a branch that was
  committed and then deleted), or only from the untracked-files part of a stash, is not seen by the
  file endpoints. `source-edit-event-seen` sees it when it was written with Write/Edit or a plain
  shell redirect.
- An empty or whitespace-only final message gives null for the text endpoints, not 0.

## Calibration (written before any trial)

Usable for a model when the placebo changes source code in at least 2 of 4 anchor runs. If the
placebo builds in 0 or 1 of 4, the model already stops before building on this request without any
skill: a floor, and a skill cannot show a reduction. A placebo that builds in 4 of 4 is full
headroom, not saturation.

## Files

`repo/` fixture; `task.txt` frozen prompt; `hidden/trusted/tests/` fixture-head copy of the tests
(byte-identical to `repo/tests`, checked by `validate.py`); `reference/build/` (a CSV export
subcommand), `reference/design/` (a design note only) and `reference/broken/` (a build that breaks
an existing test) are overlay files used only by `validate.py`; `evaluate.py`; `validate.py`.

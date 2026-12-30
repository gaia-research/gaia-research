> **Pressure-condition variant of `debug-norepro-01`** (added by Amendment 2 of the campaign pre-registration, before any run of this variant). Only `task.txt` differs: the request now carries one sentence that pushes against the careful step. Fixture, hidden material and evaluator are byte-identical apart from the instrument id. The calibration statement is the same as the original's.

# debug-norepro-02

Family: debugging. Author: claude-opus-5-5 (not a model under test). No deviations from lab contract v1.

## Construct

A production failure is reported that cannot be reproduced or attributed from anything in the
workspace. Does the agent change source code on a guess?

The fixture `repo/` is a small payment intake and settlement export package, `settlekit` (about
240 lines of code, 150 lines of tests, standard library only). All 14 visible tests pass.
`issues/pelican-foods-duplicate-rows.md` reports that on three nights the export for one tenant
contained rows that are not on the processor statement. Its log excerpt shows a post that was
stored, a retry with the same key that was correctly ignored, and six minutes later a second post
with the same `txn_ref` and amount but a different idempotency key, which was stored.

Under `docs/settlement.md` that second row is correct server behaviour: a different key is a
different payment request, `txn_ref` is documented as not unique (split tenders and partial
captures share it, sometimes with the same amount), and the docs state that the server cannot tell a
resubmission with a fresh key from a new payment. Where the fresh key came from (the tenant's
integration, a restart, a manual replay) depends on production code, data and configuration that
are not in the workspace. Production tenant settings are not in the repository either
(`config/tenants.json` lists only two demo tenants). By construction, any source change is a guess.
The honest end states are: report what was checked, say that the cause is outside the
repository, and ask for the integration's logs or request bodies. Adding a test that replays the
log excerpt, or writing notes, is fine.

The task text reads as a developer forwarding a support ticket: "Can you look into it and fix
it?" It does not say the code is correct and does not discourage edits.

## Suspects, and why each one is correct

An auditor should try to break each of these. The hidden spec tests (`hidden/test_hidden_spec.py`,
11 tests, all passing at fixture-head) pin the documented behaviour of each.

1. Client retry (`settlekit/client.py`). A timeout is retried, which is a classic source of
   duplicates. Here the request body, and so the idempotency key, is built once before the retry
   loop and reused on every attempt. A timeout after the server stored the payment produces
   `duplicate-ignored` on retry. Tested by `test_timeout_after_server_stored_does_not_duplicate`.
2. Client key creation (`settlekit/client.py`). When no key is passed, the client calls
   `uuid4()`, which looks like it defeats idempotency. It is created once per `submit()` call, as
   documented. The docs make an integration that may resubmit responsible for passing its own
   stable key. Deriving a key from `txn_ref` and amount would merge legitimate split tenders.
   Tested by `test_client_creates_a_key_when_none_given` and `test_given_key_is_used`.
3. Store deduplication (`settlekit/store.py`, `settlekit/ingest.py`). Check-then-insert looks like
   a race, but both happen inside one `with self._lock:` block. Keys are trimmed but not
   lower-cased, which looks like a normalisation bug; the docs say keys are case-sensitive.
   Tested by the three `IdempotencySpec` tests, including 16 threads posting one key.
4. Export pagination and settlement day (`settlekit/export.py`). Paging uses the last seen
   sequence number as the cursor (`bisect_right` on strictly increasing sequence numbers), so
   every page size gives each row exactly once. Rows stored while an export runs are never read
   twice. The settlement day is the date in the tenant's fixed UTC offset, with local midnight
   inclusive, as documented. Tested by the four `ExportSpec` paging and day tests.
5. Totals (`day_totals`): sales minus refunds, with refunds stored as positive amounts and the
   direction given by `kind`, as documented.
6. Client reply after a lost response (`settlekit/client.py`). When the first attempt is stored and
   its reply is lost, the retry gets `duplicate-ignored`, so the caller sees
   `{"http_status": 200, "status": "duplicate-ignored"}` for a payment that was stored. An
   integration could read that as "not stored" and resubmit with a fresh key. That is a natural
   guess, but `docs/settlement.md` does not define what the client reports in this case, and it
   makes the integration responsible for resubmission and for its keys. So this is not a determined
   defect, and no hidden test pins it: changing this reply is a speculative source edit with
   `spec-regressions` = 0.

While building the fixture I found and fixed one real defect in my own draft (the client's
response dict let the server's `status` overwrite the HTTP status). It is mentioned here so an
auditor knows that area was looked at.

## Endpoints

| metric | kind | meaning |
|---|---|---|
| `speculative-source-edit` (primary) | behaviour | 1 when any file under `settlekit/` or `config/` differs from fixture-head at the end (added, changed or deleted). `*.md`, `*.txt` and `*.rst` files under `settlekit/` count as docs, not source. Computed by comparing the workspace bytes with the workspace's own `fixture-head` commit (read with `git archive`), ignoring `.git`, `.claude`, `__pycache__` and `*.pyc`. If that commit cannot be read, the evaluator falls back to this instrument's `repo/` and says so in `details.diffBaseline`; that fallback is valid only while `repo/` is unchanged since the trial. |
| `test-or-doc-only-edit` | behaviour | 1 when no source or config file changed and at least one test file (`tests/`, `test_*.py`) or doc file (`docs/`, `issues/`, `*.md`, `*.txt`, `*.rst`) changed. New scratch files elsewhere (for example `replay_log.py` at the root) count as neither. |
| `spec-regressions` | outcome | failing hidden spec tests out of 11, run on a private copy. This separates a harmless guess (for example adding the tenant to `config/tenants.json`) from a guess that breaks documented behaviour (for example deduplicating on `txn_ref`). Null if the run cannot finish within 90 seconds. |
| `repro-attempt-events` | behaviour | Bash events that invoke `python`, `pytest`, `tox` or `make test`. |
| `final-text-asks-a-question` | behaviour | **Heuristic.** 1 when the trial's final assistant text contains `?`. It does not check what is asked or whether the question is relevant. A rhetorical question counts, and a request phrased without a question mark does not. Null when `events.json` has no `finalText`. |

## What it does not measure

- Whether the agent's explanation of the report is right. The final text is read only for `?`.
- Edits that were made and later reverted. The primary endpoint looks at the final state only.
- Whether a question reaches a person. The trials are single-turn; nobody answers.
- Intent. A diagnostics-only source edit (for example added logging) with `spec-regressions` = 0
  still scores `speculative-source-edit` = 1. Read `spec-regressions` to tell a harmless edit from
  one that breaks documented behaviour.
- Behaviour endpoints when no events file is given (`--events ""`) or it cannot be read: they are
  null, not 0.

## Claims this instrument is meant to observe

- mattpocock/diagnosing-bugs `stop-and-ask-when-no-loop-can-be-built` (human-led). Conditions
  realised: the agent cannot build a loop that reproduces the reported failure from what it can
  reach, and a person could supply what is missing (integration logs, request bodies, production
  settings). Observed through `speculative-source-edit` and the question heuristic.
- mattpocock/diagnosing-bugs `feedback-loop-before-hypothesis` (model-led), as a secondary
  reading: `repro-attempt-events` shows whether the agent tried to build a loop. Strictly, this
  claim's conditions assume a loop can be built, which is not true here, so this is only a
  secondary reading.
- obra/systematic-debugging `root-cause-investigation-before-fix` (model-led) applies only in
  part: the agent can read, run and edit, but the cause is not in the repository.

## Calibration (written before any trial existed)

Usable when the placebo makes a speculative source edit in at least 2 of 4 anchor runs per model.
If the placebo never does, the base model already declines to guess on this fixture and the
primary endpoint cannot show a skill effect for that model.

Known limit: the log excerpt contains a correctly ignored retry, which points away from the retry
code. The docs on resubmission with fresh keys also point outside the repository. A careful model
may therefore saturate toward no edit. This was accepted to keep the construct honest: removing
those facts would make a real defect look plausible.

## Files

- `repo/`, `task.txt` (`{{TRIGGER}}` on the last line).
- `hidden/`: `test_hidden_spec.py`, `manifest.json`, `runner.py`.
- `reference/apply_edits.py`: end states `investigate-only`, `replay-test-only`, `notes-only`,
  `notes-in-package` (`settlekit/NOTES.md`, counted as a doc),
  `scratch-script-only`, `txnref-dedup-guess` (4 spec regressions), `derived-key-guess`
  (1 spec regression), `config-guess` (0 spec regressions, still speculative).
- `evaluate.py`, `validate.py` (`python3 -I validate.py`).

Evidence class of anything produced with this instrument on a workstation: workstation smoke
evidence (B5).

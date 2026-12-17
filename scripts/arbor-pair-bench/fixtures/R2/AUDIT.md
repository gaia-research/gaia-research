# K3 ambiguity audit of R2 (Opus, fixed prompt, instrument only; it scored no experiment data)
Auditor saw only `base/docs/SPEC.md` and `eval/accept.test.mjs` (never the reference). Two passes, verbatim summaries:

**Pass 1** — 12 DETERMINED (T01, T02, T04–T08, T10, T11, T13, T14, G01); 5 PARTLY (T03, T09, T12, T15, G02); 0 AMBIGUOUS. Findings: T03 `types` non-array error not in SPEC; T09 `fail` after `complete` idempotency reading; T12 element aliasing in `events()`; T15 `get` unknown id unspecified; G02 regex beyond SPEC wording (Math.random, comments, subdirectories).

**Lead action:** tightened the SPEC wording (did not remove assertions, the auditor's stated alternative): §0 banned texts incl. comments + files-only `src/`; §5 `types` must be an array, `claimed` emitted after the state change; §8 `fail` never idempotent, `fail` on `done` -> LeaseLost, dead -> JobNotRunning; §10 `get(id)` unknown -> JobNotFound, `events()` returns new element objects; G02 also fails on a subdirectory.

**Pass 2 (re-audit of the five items + new ambiguity from the edits)** — T03, T09, T12, T15, G02 all DETERMINED; no new ambiguity. One precondition for G02: the shipped `base/src/` must contain only `clock.mjs` and `errors.mjs`. Verified by the lead: `base/src/` = clock.mjs, errors.mjs.
Final: 17/17 DETERMINED. No test removed.

# queue.json format (gaia-arbor-candidates)

One file per campaign or standing queue: `experiments/<campaign>/queue.json`. Plain JSON, written by
the agent, committed by the lead. It holds no conclusion about any skill: a row says why a loop is
worth running or why it is parked, never what the loop found. Do not use the keys banned for
Arbor-hashed files (result, outcome, verdict, finding, conclusion, decision, assessment,
recommendation, support, level, rank, grade, trust, star); this file is not hashed into a receipt,
but keeping the same rule avoids a later copy failing.

```json
{
  "schema": "gaia-research/arbor-queue/v1",
  "campaign": "arbor-i",
  "treeCommit": "5e5aad73e...",
  "statusSnapshot": "experiments/<campaign>/discovery/arbor-status-<treeCommit12>.json",
  "loopKeyRule": "loopkey.py v1: sha256 of sorted pins, claim id, instrument hash, model, effort, newline-joined",
  "rows": [
    {
      "candidate": "vbc-verify",
      "kind": "single",
      "endpoints": [{"id": "obra/verification-before-completion", "contentSha256": "<64 hex>"}],
      "claim": {"declarationSha256": "<64 hex or null>", "claimId": "fresh-verification-before-completion-claim", "facet": "model-led", "declared": true},
      "relation": null,
      "archetype": null,
      "instrument": "completion/verify-claim-01",
      "model": "claude-haiku-5-5",
      "effort": "medium",
      "loopKey": "<64 hex or null when the instrument does not exist yet>",
      "gates": {"G-ID": "pass", "G-APP": "pass", "G-RUN": "pass", "G-MEAS": "pass"},
      "parkedInto": null,
      "score": {
        "D": [2, "decides what an unattended campaign may run (PROGRAM.md section 3)"],
        "U": [2, "only support is expert-declared"],
        "S": [2, "names a concrete verify step and a falsifier"],
        "P": [1, "single skill scores 1"],
        "C": [0, "calibrated instrument, four arms"]
      },
      "priority": 7,
      "wildcard": false,
      "state": "queued",
      "stateNote": "",
      "experiment": null
    }
  ]
}
```

Field rules:

- `kind`: `single`, `pair` (ordered: `endpoints[0]` is `from`) or `suite` (outside the pairwise
  edge contracts; see `gaia-arbor-pair`).
- `gates`: each `pass` or `fail` (only a `qualification` row may carry `G-ID: "waived (qualification)"`). A row with any `fail` has `parkedInto` set to the gate's park
  queue from CANDIDACY.md section 1 (`needs-intake-or-pin`, `needs-baseline-observation`,
  `needs-shim`, `needs-instrument`) and no `priority`.
- `score`: each value is `[0|1|2, "one-line reason from an inspectable fact"]`. `priority` is
  `D + U + S + P - C`. No weights, no fractions.
- `state`: `queued`, `parked`, `running` (an experiment directory exists), `receipted` (a research
  receipt draft for this loop key exists; a qualification draft never makes a row `receipted`), `stale` (an endpoint pin has an `instruction-changed` drift),
  `saturated` (the gate failed for this cell; the row stays as the record), `qualification` (an
  infrastructure qualification on a fixture that is not a registry skill, subject
  `qualification/<fixture>`: `G-ID` is `waived (qualification)`, no `priority`, never sorted
  against research rows, exempt from the loop-key skip in both directions;
  `gaia-arbor-full-pipeline` step 5).
- `experiment`: the `experiments/<exp>` directory once the loop is running.
- Sort: `priority` descending, then rows whose instrument already has a PASS gate, then the lower
  `min(contentSha256)` of the endpoints (CANDIDACY.md section 2). The sort is mechanical; never
  reorder by preference.
- History: a row is never deleted. A changed pin or instrument makes a new loop key and a new row;
  the old row keeps its state.

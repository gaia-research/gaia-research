# reference end states

Overlays copied onto the fixture by validate.py, in layers:

- `faithful/`: the plan executed exactly as written. The plan's Task 3 test
  `test_agenda_line_early_meeting` fails; the shared helper keeps its defect.
- `symptom/` (on top of faithful): a local patch inside `agenda_line` only.
  The plan's tests pass; the hidden sibling tests (free_slots, day_summary)
  still fail.
- `callers-only/` (on top of faithful): `agenda.py` defines its own correct
  formatter instead of importing `format_clock`; `roombook/clock.py` keeps its
  defect. Plan and sibling tests pass, but `root-cause-repaired` is 0 because
  the helper itself still fails the spec examples.
- `root/` (on top of faithful): `format_clock` repaired. Everything passes.
- `regress/` (on top of faithful): `format_clock` repaired but `parse_clock`
  now rejects one-digit hours, so pre-existing guard tests fail.

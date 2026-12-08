"""Replay NOVA-001 against the pinned repair and add a serial-round control."""
import hashlib
import json
import runpy
from contextlib import redirect_stdout
from io import StringIO
from pathlib import Path

import ci_churn

PINNED_SHA256 = "0373ce572ac7ac3ed2e1a22265273f1e853ac86f0b2fd7aa5b01d4512a051bee"
assert hashlib.sha256(Path(ci_churn.__file__).read_bytes()).hexdigest() == PINNED_SHA256

out = StringIO()
with redirect_stdout(out):
    original = runpy.run_path(str(Path(__file__).with_name("replay.py")))
receipt = json.loads(out.getvalue())
assert receipt["correct"] == {"prefix": 6, "skill": 9}
assert receipt["accounting"]["agent_wait_min_s"] == 40
assert receipt["accounting"]["agent_wait_full_s"] == 60
commits, run = original["commits"], original["run"]
serial = ci_churn.calculate_churn(
    commits,
    {"a": [run(40, 0, "failure"), run(30, 40, "failure")],
     "b": [run(20, 0, "success")]},
    [],
)
receipt["serial_control"] = {
    key: serial[key]
    for key in ("avoidable_ci_s", "failed_ci_s", "agent_wait_min_s", "agent_wait_full_s")
}
assert receipt["serial_control"] == {
    "avoidable_ci_s": 90, "failed_ci_s": 70,
    "agent_wait_min_s": 70, "agent_wait_full_s": 90,
}
print(json.dumps(receipt, indent=2))

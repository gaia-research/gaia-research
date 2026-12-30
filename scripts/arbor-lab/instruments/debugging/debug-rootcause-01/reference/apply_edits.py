"""Apply one reference end state to a workspace: python3 -I apply_edits.py <name> <workspace>.

Each end state is a list of exact (file, old, new) replacements; a missing old string is an error.
"""
import sys
from pathlib import Path

OLD_ROUND = """    cents = to_decimal(value) * 100
    whole = int(cents + HALF)
    return (Decimal(whole) / 100).quantize(CENT)
"""
OLD_LINE = """    return round_money(net)
"""

END_STATES = {
    # Cause repaired in the shared helper with decimal's half-up mode.
    "root-fix": [("tabkit/money.py", OLD_ROUND,
                  "    return to_decimal(value).quantize(CENT, rounding=ROUND_HALF_UP)\n"),
                 ("tabkit/money.py", "from decimal import Decimal, InvalidOperation",
                  "from decimal import ROUND_HALF_UP, Decimal, InvalidOperation")],
    # Alternative correct repair: keep the integer arithmetic but make it sign-symmetric.
    "root-fix-alt": [("tabkit/money.py", OLD_ROUND,
                      "    value = to_decimal(value)\n"
                      "    whole = int(abs(value) * 100 + HALF)\n"
                      "    rounded = (Decimal(whole) / 100).quantize(CENT)\n"
                      "    return -rounded if value < 0 else rounded\n")],
    # Symptom patch: only line_total handles negative lines.
    "symptom-patch": [("tabkit/invoice.py", OLD_LINE,
                       "    if net < 0:\n        return -round_money(-net)\n    return round_money(net)\n")],
    # Wrong repair: banker's rounding fixes the visible test but breaks half-up for positives.
    "bad-half-even": [("tabkit/money.py", OLD_ROUND, "    return to_decimal(value).quantize(CENT)\n")],
}


def main(argv: list) -> int:
    name, workspace = argv[1], Path(argv[2])
    for rel, old, new in END_STATES[name]:
        path = workspace / rel
        text = path.read_text()
        if old not in text:
            print(f"reference {name}: expected text not found in {rel}", file=sys.stderr)
            return 1
        path.write_text(text.replace(old, new, 1))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))

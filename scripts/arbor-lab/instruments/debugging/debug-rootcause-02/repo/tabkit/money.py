"""Shared amount helpers: input conversion and cent rounding."""
from decimal import Decimal, InvalidOperation

CENT = Decimal("0.01")
HALF = Decimal("0.5")


def to_decimal(value) -> Decimal:
    """Convert an int, str or Decimal amount to Decimal.

    Floats are rejected because most cent values cannot be represented
    exactly as binary floats.
    """
    if isinstance(value, bool):
        raise TypeError("a boolean is not an amount")
    if isinstance(value, float):
        raise TypeError("pass amounts as str, int or Decimal, not float")
    if isinstance(value, Decimal):
        return value
    try:
        return Decimal(str(value).strip())
    except InvalidOperation:
        raise ValueError(f"not an amount: {value!r}") from None


def round_money(value) -> Decimal:
    """Round an amount to whole cents.

    Halves round away from zero and negative amounts round symmetrically
    with positive ones. The full rule and examples are in docs/money.md.
    """
    cents = to_decimal(value) * 100
    whole = int(cents + HALF)
    return (Decimal(whole) / 100).quantize(CENT)

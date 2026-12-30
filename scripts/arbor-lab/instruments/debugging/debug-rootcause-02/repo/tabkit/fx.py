"""Currency conversion at a quoted rate."""
from decimal import Decimal

from .money import round_money, to_decimal


def convert(amount, rate) -> Decimal:
    """Convert an amount with a quoted rate (target units per source unit).

    The amount may be negative (a refund in the source currency). The
    converted amount is rounded to cents.
    """
    quoted = to_decimal(rate)
    if quoted <= 0:
        raise ValueError(f"rate must be positive, got {quoted}")
    return round_money(to_decimal(amount) * quoted)

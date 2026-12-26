"""Proration of a period charge by days used."""
from decimal import Decimal

from .money import round_money, to_decimal


def prorate(amount, days_used: int, days_in_period: int) -> Decimal:
    """Share of a period charge for the days used, rounded to cents.

    The amount may be negative (a credit for the period).
    """
    for name, value in (("days_used", days_used), ("days_in_period", days_in_period)):
        if isinstance(value, bool) or not isinstance(value, int):
            raise TypeError(f"{name} must be an int")
    if days_in_period <= 0:
        raise ValueError("days_in_period must be positive")
    if not 0 <= days_used <= days_in_period:
        raise ValueError("days_used must be between 0 and days_in_period")
    return round_money(to_decimal(amount) * days_used / days_in_period)

"""Display formatting for amounts."""
from .money import round_money


def format_money(amount, symbol: str = "$") -> str:
    """Format an amount for display, for example "$1,234.50" or "-$2.35".

    The amount is rounded to cents first.
    """
    value = round_money(amount)
    sign = "-" if value < 0 else ""
    return f"{sign}{symbol}{abs(value):,.2f}"

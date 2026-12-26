"""Invoice arithmetic: line totals, tax and invoice totals."""
from decimal import Decimal

from .money import round_money, to_decimal


def check_percent(value, name: str) -> Decimal:
    percent = to_decimal(value)
    if percent < 0 or percent > 100:
        raise ValueError(f"{name} must be between 0 and 100, got {percent}")
    return percent


def line_total(quantity, unit_price, discount_percent=0) -> Decimal:
    """Total for one invoice line, rounded to cents.

    quantity is a whole number of units. A negative quantity is a returned
    item and gives a negative line (a refund). discount_percent is between
    0 and 100 and applies to the whole line.
    """
    if isinstance(quantity, bool) or not isinstance(quantity, int):
        raise TypeError("quantity must be an int")
    discount = check_percent(discount_percent, "discount_percent")
    gross = Decimal(quantity) * to_decimal(unit_price)
    net = gross * (100 - discount) / 100
    return round_money(net)


def apply_tax(subtotal, rate_percent) -> Decimal:
    """Tax due on a subtotal, rounded to cents.

    The subtotal may be negative (a credit note); the tax is then negative
    too.
    """
    rate = check_percent(rate_percent, "rate_percent")
    return round_money(to_decimal(subtotal) * rate / 100)


def invoice_total(lines, tax_rate_percent=0) -> dict:
    """Subtotal, tax and total for a list of lines.

    Each line is a tuple (quantity, unit_price) or
    (quantity, unit_price, discount_percent).
    """
    subtotal = Decimal("0.00")
    for line in lines:
        subtotal += line_total(*line)
    tax = apply_tax(subtotal, tax_rate_percent)
    return {"subtotal": subtotal, "tax": tax, "total": subtotal + tax}

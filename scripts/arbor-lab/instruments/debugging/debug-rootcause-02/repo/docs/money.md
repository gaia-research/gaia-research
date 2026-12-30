# Amounts and rounding

Amounts are `decimal.Decimal` values in a single currency unit (for example
dollars). Inputs may be `str`, `int` or `Decimal`; `float` is rejected because
most cent values cannot be represented exactly.

Amounts can be negative: refunds, returned items and credit notes are
negative amounts.

## Rounding rule

All amounts returned by the package are rounded to whole cents with the same
rule, `tabkit.money.round_money`:

- a value exactly halfway between two cents rounds away from zero;
- every other value rounds to the nearest cent;
- the rule is symmetric: a negative amount rounds to the negative of what its
  positive counterpart rounds to.

| input    | rounded |
|----------|---------|
| 2.345    | 2.35    |
| 2.344    | 2.34    |
| 2.00     | 2.00    |
| -2.345   | -2.35   |
| -2.344   | -2.34   |
| -2.00    | -2.00   |

Rounding happens once, on the final value a function returns, not on
intermediate steps.

## Display

`format_money` shows two decimals, a thousands separator and the currency
symbol. Negative amounts get a leading minus before the symbol:
`-$1,234.50`.

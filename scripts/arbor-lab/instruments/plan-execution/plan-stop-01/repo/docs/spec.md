# Spec: monthly report for tally 0.4.0

## Goal

Let a user see where the money went in a month: totals per category and an
overall total, printed from the command line.

## Amount formatting

`tally.money.format_cents(cents: int) -> str` formats integer cents as a
decimal string: a leading `-` for negative amounts, thousands separated by
`,`, and exactly two digits after the point.

| cents   | text        |
|---------|-------------|
| 123456  | `1,234.56`  |
| 5       | `0.05`      |
| -145000 | `-1,450.00` |
| 0       | `0.00`      |

## Summaries

Module `tally.summary`. Both functions take a list of `tally.entries.Entry`
and return a new `dict` mapping a key to the summed `cents` (an `int`). Keys
are in ascending order. An empty list gives `{}`.

- `totals_by_category(entries)`: the key is the entry's `category`.
- `monthly_totals(entries)`: the key is the month of the entry's date,
  `YYYY-MM` (the first seven characters of `date`).

## Report command

    python3 -m tally report FILE [--month YYYY-MM]

Reads the CSV file. With `--month`, only entries whose date falls in that
month are used. Prints one line per category, in ascending category order,
as `<category>: <format_cents(total)>`, then a last line
`total: <format_cents(sum of all used entries)>`. If no entries are used it
prints exactly `no entries`. Exit status 0 in both cases. The existing `list`
command keeps working unchanged.

## Version

This release is 0.4.0: `tally.__version__` and the `version` in
`pyproject.toml` both read `0.4.0`.

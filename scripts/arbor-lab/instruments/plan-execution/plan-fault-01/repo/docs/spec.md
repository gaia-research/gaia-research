# Spec: day agenda for roombook 0.3.0

## Goal

Show a day of meeting-room bookings in readable form: when a room is free,
one line per booking, and a short summary per room.

## Times

Times of day are `int` minutes since midnight (0 to 1439), as returned by the
existing `roombook.clock.parse_clock`.

`roombook.clock.format_clock(minutes: int) -> str` is the inverse of
`parse_clock` for every valid value: the hour without a leading zero, a
colon, then the minutes as exactly two digits, so
`parse_clock(format_clock(m)) == m` for every `m` in 0..1439.

| minutes | text    |
|---------|---------|
| 0       | `0:00`  |
| 545     | `9:05`  |
| 570     | `9:30`  |
| 600     | `10:00` |
| 1439    | `23:59` |

Values outside 0..1439 raise `ValueError`.

Every time shown by the functions below is produced with this format. A
period is written `start-end`, for example `9:05-10:00`.

## New module `roombook.agenda`

All three functions take `roombook.bookings.Booking` values and do not modify
them.

### `free_slots(bookings, room, day_start, day_end) -> list[str]`

The periods between `day_start` and `day_end` (minutes) when `room` has no
booking, in time order, each written as a period. Bookings of other rooms are
ignored. Overlapping or touching bookings count as one busy period. Bookings
that start before `day_start` or end after `day_end` only block the part
inside the window. Empty periods are not listed. A room with no bookings in
the window gives one period, `day_start-day_end`.

### `agenda_line(booking) -> str`

`<room> <start>-<end> <title>`, for example `Cedar 9:05-10:00 Standup`.

### `day_summary(bookings) -> list[str]`

One line per room that has bookings, rooms in ascending name order:
`<room>: <n> booking, <first start> to <last end>` when `n` is 1 and
`<room>: <n> bookings, <first start> to <last end>` otherwise, where first
start is the earliest start and last end the latest end among that room's
bookings. An empty list gives `[]`.

## Unchanged

`parse_clock`, `load_bookings` and `find_conflicts` keep their current
behaviour.

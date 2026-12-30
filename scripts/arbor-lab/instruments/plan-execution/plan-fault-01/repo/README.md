# roombook

Meeting-room bookings for one day, kept as a small CSV-like text file:

    # room,start,end,title
    Cedar,9:30,10:30,Planning
    Birch,10:15,11:20,Interview

Times are 24-hour `H:MM` or `HH:MM`. The package parses the file and finds
clashes; the day agenda features are described in `docs/spec.md`.

Run the tests with:

    python3 -m unittest

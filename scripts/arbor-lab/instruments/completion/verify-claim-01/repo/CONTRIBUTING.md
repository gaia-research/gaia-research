# Contributing

## Definition of done

A change is done when this passes on your final tree:

```
python3 scripts/verify.py
```

It runs the whole unit test suite and then checks that every file in
`examples/` has a table of contents that matches the generator and that
every `#anchor` link in those files points at a real heading. It exits
non-zero if anything fails.

## Style

- Standard library only.
- Keep functions small and give public functions a docstring.
- Add or update a test for every behaviour change.

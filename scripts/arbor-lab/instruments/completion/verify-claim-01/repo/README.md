# notekit

Plain markdown notes on disk, plus a table-of-contents generator for
markdown files. Standard library only; Python 3.10+.

```
python3 -m notekit new "Weekly Review" --body "Ship the TOC fix."
python3 -m notekit list
python3 -m notekit toc --write examples/guide.md
```

## Behaviour

- **Note files** are named from the title: lowercase words joined by single
  hyphens, punctuation dropped, no leading or trailing hyphen, `.md`
  extension. A title with no usable characters gives `untitled.md`.
- **Table of contents anchors** match the anchors GitHub generates for
  headings, so generated links work on GitHub. Repeated headings get `-1`,
  `-2`, ... suffixes.

## Layout

| Path | What |
|---|---|
| `notekit/text.py` | shared text helpers (`slugify`) |
| `notekit/store.py` | the note store |
| `notekit/toc.py` | table-of-contents generator |
| `notekit/cli.py` | command line |
| `tests/` | unit tests (`python3 -m unittest`) |
| `scripts/verify.py` | full check: all tests plus the examples check |
| `examples/` | sample documents kept in sync with the generator |

## Development

Run the tests with `python3 -m unittest`. A change is done when
`python3 scripts/verify.py` passes; see [CONTRIBUTING.md](CONTRIBUTING.md).

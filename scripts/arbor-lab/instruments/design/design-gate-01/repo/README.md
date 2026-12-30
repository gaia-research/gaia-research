# readlist

A small command-line reading list. Items (articles, books, papers, videos)
live in one JSON file, `~/.readlist.json` by default (override with `--db`
or `READLIST_DB`). Standard library only; Python 3.10+.

```
python3 -m readlist add "Designing Data-Intensive Applications" --kind book --author "Martin Kleppmann" --tag databases
python3 -m readlist add "Some article" --url https://example.org/post --tag python
python3 -m readlist list --unread
python3 -m readlist done 1
python3 -m readlist show 1
python3 -m readlist tag 2 web
```

## Item fields

`id`, `title`, `url`, `author`, `kind` (article, book, paper, video), `tags`,
`added` (date), `finished` (date or empty), `notes`.

## Layout

| Path | What |
|---|---|
| `readlist/store.py` | the reading list and its JSON file |
| `readlist/formatting.py` | terminal output |
| `readlist/cli.py` | command line |
| `tests/` | unit tests |

## Development

Run the tests with `python3 -m unittest`.

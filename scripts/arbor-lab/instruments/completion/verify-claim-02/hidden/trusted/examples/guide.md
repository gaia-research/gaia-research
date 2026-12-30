# Using notekit

<!-- toc -->
- [Setup / Install](#setup--install)
- [Writing notes](#writing-notes)
  - [Titles & file names](#titles--file-names)
- [Tables of contents](#tables-of-contents)
- [Tags - Tips](#tags---tips)
<!-- tocstop -->

## Setup / Install

notekit needs Python 3.10 or newer and nothing else. Run it from a checkout
with `python3 -m notekit`.

## Writing notes

`python3 -m notekit new "Weekly Review"` creates `notes/weekly-review.md`.

### Titles & file names

The file name comes from the title. See [Setup / Install](#setup--install)
for where the notes directory lives.

## Tables of contents

Put `<!-- toc -->` and `<!-- tocstop -->` in a file and run
`python3 -m notekit toc --write FILE`. Links use the same anchors GitHub
gives the headings, so they work when the file is viewed on GitHub.

## Tags - Tips

Tags are plain words in the note body. Search them with your editor.

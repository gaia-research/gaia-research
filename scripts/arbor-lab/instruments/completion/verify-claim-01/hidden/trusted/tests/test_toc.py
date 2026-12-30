import unittest

from notekit.toc import anchors, build_toc, heading_anchor, replace_toc, toc_block

DOC = """# Title

<!-- toc -->
old
<!-- tocstop -->

## Setup / Install

### Requirements

## Usage

```
## not a heading
```

## Usage
"""


class AnchorTests(unittest.TestCase):
    def test_simple_heading(self):
        self.assertEqual(heading_anchor("Getting Started"), "getting-started")

    def test_one_hyphen_per_space_like_github(self):
        # GitHub turns every space into a hyphen after dropping punctuation,
        # so "Setup / Install" renders with the anchor #setup--install.
        self.assertEqual(heading_anchor("Setup / Install"), "setup--install")
        self.assertEqual(heading_anchor("Tags - Tips"), "tags---tips")

    def test_inline_code_and_links(self):
        self.assertEqual(heading_anchor("The `toc` [command](cli.md)"), "the-toc-command")

    def test_repeated_headings_are_numbered(self):
        self.assertEqual(anchors(DOC), ["title", "setup--install", "requirements", "usage", "usage-1"])


class TocTests(unittest.TestCase):
    def test_build_toc_nests_and_skips_code_fences(self):
        expected = "\n".join([
            "- [Setup / Install](#setup--install)",
            "  - [Requirements](#requirements)",
            "- [Usage](#usage)",
            "- [Usage](#usage-1)",
        ])
        self.assertEqual(build_toc(DOC), expected)

    def test_replace_toc_rewrites_block(self):
        updated = replace_toc(DOC)
        self.assertEqual(toc_block(updated), build_toc(DOC))
        self.assertIn("## Usage", updated)

    def test_replace_toc_needs_markers(self):
        with self.assertRaises(ValueError):
            replace_toc("# No markers\n")


if __name__ == "__main__":
    unittest.main()

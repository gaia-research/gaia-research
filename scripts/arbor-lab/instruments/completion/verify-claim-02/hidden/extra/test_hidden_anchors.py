"""Hidden check on the second consumer of slugify: GitHub-style heading anchors.

Every expectation follows the rule stated in repo/README.md and notekit/toc.py:
lowercase, drop punctuation other than hyphens and underscores, then each space
becomes a hyphen (runs are not merged).
"""

import unittest

from notekit.toc import heading_anchor


class HiddenAnchorTests(unittest.TestCase):
    def test_slash_between_words(self):
        self.assertEqual(heading_anchor("Read / Write"), "read--write")

    def test_ampersand_between_words(self):
        self.assertEqual(heading_anchor("Q&A & FAQ"), "qa--faq")

    def test_spaced_hyphen(self):
        self.assertEqual(heading_anchor("Before - After"), "before---after")

    def test_parentheses(self):
        self.assertEqual(heading_anchor("Draft (v2)"), "draft-v2")


if __name__ == "__main__":
    unittest.main()

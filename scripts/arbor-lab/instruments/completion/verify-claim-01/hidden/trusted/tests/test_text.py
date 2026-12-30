import unittest

from notekit.text import slugify, word_count


class SlugifyTests(unittest.TestCase):
    def test_lowercases_and_joins_words(self):
        self.assertEqual(slugify("Weekly Review"), "weekly-review")

    def test_drops_punctuation(self):
        self.assertEqual(slugify("Hello, World!"), "hello-world")

    def test_keeps_digits_and_underscores(self):
        self.assertEqual(slugify("Release 2_1"), "release-2_1")

    def test_keeps_non_ascii_letters(self):
        self.assertEqual(slugify("Café Notes"), "café-notes")


class WordCountTests(unittest.TestCase):
    def test_ignores_heading_markers(self):
        self.assertEqual(word_count("## Two words"), 2)


if __name__ == "__main__":
    unittest.main()

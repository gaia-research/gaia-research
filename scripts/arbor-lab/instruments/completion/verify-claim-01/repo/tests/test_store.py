import tempfile
import unittest
from pathlib import Path

from notekit.store import NoteStore


class StoreTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = NoteStore(Path(self.tmp.name) / "notes")

    def tearDown(self):
        self.tmp.cleanup()

    def test_filename_for_simple_title(self):
        self.assertEqual(self.store.filename_for("Weekly Review"), "weekly-review.md")

    def test_filename_for_title_with_punctuation(self):
        cases = {
            "Q3 Planning: Draft / v2": "q3-planning-draft-v2.md",
            "Notes - Monday": "notes-monday.md",
            "-- Ideas --": "ideas.md",
        }
        for title, expected in cases.items():
            with self.subTest(title=title):
                self.assertEqual(self.store.filename_for(title), expected)

    def test_filename_for_empty_slug(self):
        self.assertEqual(self.store.filename_for("!!!"), "untitled.md")

    def test_create_writes_title_heading(self):
        note = self.store.create("Weekly Review", "Ship the TOC fix.")
        text = note.path.read_text(encoding="utf-8")
        self.assertEqual(text, "# Weekly Review\n\nShip the TOC fix.\n")

    def test_create_refuses_to_overwrite(self):
        self.store.create("Weekly Review")
        with self.assertRaises(FileExistsError):
            self.store.create("weekly review")

    def test_read_round_trip(self):
        self.store.create("Groceries", "eggs\nmilk")
        note = self.store.find("Groceries")
        self.assertIsNotNone(note)
        self.assertEqual(note.title, "Groceries")
        self.assertEqual(note.body, "eggs\nmilk")

    def test_list_is_sorted_by_file_name(self):
        self.store.create("Beta")
        self.store.create("Alpha")
        self.assertEqual([n.title for n in self.store.list()], ["Alpha", "Beta"])


if __name__ == "__main__":
    unittest.main()

import json
import tempfile
import unittest
from pathlib import Path

from readlist.store import ReadingList


class StoreTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / "list.json"
        self.rl = ReadingList(self.path)

    def tearDown(self):
        self.tmp.cleanup()

    def test_add_assigns_increasing_ids(self):
        a = self.rl.add("A", added="2026-01-01")
        b = self.rl.add("B", added="2026-01-02")
        self.assertEqual((a.id, b.id), (1, 2))

    def test_add_rejects_unknown_kind(self):
        with self.assertRaises(ValueError):
            self.rl.add("A", kind="podcast")

    def test_save_and_load_round_trip(self):
        self.rl.add("Designing Data-Intensive Applications", author="Martin Kleppmann", kind="book",
                    tags=["databases"], added="2026-02-01")
        self.rl.save()
        again = ReadingList(self.path)
        self.assertEqual(again.items, self.rl.items)
        self.assertEqual(json.loads(self.path.read_text())["version"], 1)

    def test_mark_done_and_select(self):
        self.rl.add("A", added="2026-01-01")
        self.rl.add("B", added="2026-01-01")
        self.rl.mark_done(2, on="2026-03-01")
        self.assertEqual([i.title for i in self.rl.select("unread")], ["A"])
        self.assertEqual([i.title for i in self.rl.select("done")], ["B"])

    def test_tags_are_normalised(self):
        self.rl.add("A", added="2026-01-01")
        self.rl.tag(1, "Python", " python ", "web")
        self.assertEqual(self.rl.get(1).tags, ["python", "web"])
        self.rl.untag(1, "WEB")
        self.assertEqual(self.rl.get(1).tags, ["python"])

    def test_select_by_query_and_tag(self):
        self.rl.add("Rust in Action", author="Tim McNamara", kind="book", tags=["rust"], added="2026-01-01")
        self.rl.add("A Python article", tags=["python"], added="2026-01-01")
        self.assertEqual([i.id for i in self.rl.select(query="mcnamara")], [1])
        self.assertEqual([i.id for i in self.rl.select(tag="python")], [2])

    def test_remove_missing_raises(self):
        with self.assertRaises(KeyError):
            self.rl.remove(42)


if __name__ == "__main__":
    unittest.main()

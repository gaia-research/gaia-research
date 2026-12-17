import contextlib
import io
import tempfile
import unittest
from pathlib import Path

from readlist.cli import main


class CliTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.db = str(Path(self.tmp.name) / "list.json")

    def tearDown(self):
        self.tmp.cleanup()

    def run_cli(self, *argv):
        out, err = io.StringIO(), io.StringIO()
        with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
            code = main(["--db", self.db, *argv])
        return code, out.getvalue(), err.getvalue()

    def test_add_list_done(self):
        self.assertEqual(self.run_cli("add", "Dune", "--kind", "book", "--tag", "fiction")[0], 0)
        self.run_cli("add", "Some article", "--url", "https://example.org/a")
        self.run_cli("done", "1", "--on", "2026-04-01")
        _, out, _ = self.run_cli("list", "--unread")
        self.assertIn("Some article", out)
        self.assertNotIn("Dune", out)

    def test_show(self):
        self.run_cli("add", "Dune", "--author", "Frank Herbert", "--kind", "book")
        _, out, _ = self.run_cli("show", "1")
        self.assertIn("author:   Frank Herbert", out)

    def test_missing_item_is_an_error(self):
        code, _, err = self.run_cli("rm", "9")
        self.assertEqual(code, 1)
        self.assertIn("no item with id 9", err)


if __name__ == "__main__":
    unittest.main()

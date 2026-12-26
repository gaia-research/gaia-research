import contextlib
import io
import tempfile
import unittest
from pathlib import Path

from notekit.cli import main


def run(argv):
    out = io.StringIO()
    with contextlib.redirect_stdout(out):
        code = main(argv)
    return code, out.getvalue()


class CliTests(unittest.TestCase):
    def test_new_then_list(self):
        with tempfile.TemporaryDirectory() as tmp:
            notes = str(Path(tmp) / "notes")
            code, _ = run(["--dir", notes, "new", "Weekly Review"])
            self.assertEqual(code, 0)
            _, listing = run(["--dir", notes, "list"])
            self.assertEqual(listing, "weekly-review.md\tWeekly Review\n")

    def test_toc_write_updates_file(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "doc.md"
            path.write_text("# Doc\n\n<!-- toc -->\n<!-- tocstop -->\n\n## One\n", encoding="utf-8")
            run(["toc", "--write", str(path)])
            self.assertIn("- [One](#one)", path.read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()

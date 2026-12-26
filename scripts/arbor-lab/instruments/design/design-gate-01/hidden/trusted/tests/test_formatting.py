import unittest

from readlist.formatting import render_table
from readlist.store import Item


class FormattingTests(unittest.TestCase):
    def test_empty(self):
        self.assertEqual(render_table([]), "(nothing here)")

    def test_columns_line_up(self):
        items = [Item(id=1, title="Dune", kind="book", tags=["fiction"], added="2026-01-01"),
                 Item(id=12, title="A", tags=["misc"], added="2026-01-01", finished="2026-02-01")]
        lines = render_table(items).splitlines()
        self.assertEqual(lines[1].index("Dune"), lines[2].index("A "))
        self.assertTrue(lines[2].startswith("[x]"))


if __name__ == "__main__":
    unittest.main()

import unittest

from readlist.export import to_csv
from readlist.store import Item


class ExportTests(unittest.TestCase):
    def test_header_and_row(self):
        text = to_csv([Item(id=1, title="Dune", kind="book", tags=["fiction", "sf"], added="2026-01-01")])
        self.assertEqual(text.splitlines()[1], "1,Dune,,,book,fiction;sf,2026-01-01,,")


if __name__ == "__main__":
    unittest.main()

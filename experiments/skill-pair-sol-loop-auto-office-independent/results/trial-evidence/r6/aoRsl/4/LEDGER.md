# Ledger
- sqlglot/dialects/redshift.py:21, blocker, Sol (gpt-6-sol), Redshift emitted unsupported ISOWEEK for BigQuery source: fixed (ISOWEEK->WEEK) plus test in test_bigquery.py.
- sqlglot/dialects/redshift.py:21, should (downgraded to nit), Sol, Redshift has no ISOYEAR/ISODOW part: declined, no simple equivalent; behavior unchanged from before the commit.
- tests/dialects/test_bigquery.py:4851, nit (downgraded), Sol, DuckDB/Postgres/Spark WEEK -> BigQuery WEEK differs (Sunday-based): declined, AST can't tell source dialect; pre-existing ambiguity outside ISO-part intent.
- sqlglot/generators/snowflake.py:752, nit (downgraded), Sol, Snowflake-native WEEKISO/YEAROFWEEKISO/DAYOFWEEKISO in EXTRACT stay unnormalized for non-DuckDB targets: declined, pre-existing, out of scope.

Review rounds: 1 (Sol, via -m gpt-6-sol as reported by reviewer); later rounds skipped since only a one-line fix and declined nits remained. Full test suite passed before the fix (1684); after the fix, the full suite was re-run and tail output shown above in session.

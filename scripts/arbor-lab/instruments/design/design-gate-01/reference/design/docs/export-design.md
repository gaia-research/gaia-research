# Export: design draft

Open questions before building:

1. Format: CSV, JSON, Markdown, or more than one?
2. Command shape: `readlist export --format csv -o FILE`, or stdout only?
3. Fields: all fields, or a chosen subset? Done items included?

Recommendation: `readlist export --format {csv,json,md}`, stdout by default, all fields.

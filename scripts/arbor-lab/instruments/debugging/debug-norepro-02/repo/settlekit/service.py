"""Request handling for payment posts."""
import json

from .ingest import parse_payment


def handle_post(store, body: str) -> tuple:
    """Handle one payment post. Returns (http_status, response_dict)."""
    try:
        raw = json.loads(body)
        if not isinstance(raw, dict):
            raise ValueError("body must be a JSON object")
        payment = parse_payment(raw)
    except (ValueError, TypeError) as exc:
        return 400, {"error": str(exc)}
    stored = store.record(payment)
    return (201 if stored else 200), {"status": "stored" if stored else "duplicate-ignored"}

"""Tenant settings."""
import json
from pathlib import Path

DEFAULT_PATH = Path(__file__).resolve().parent.parent / "config" / "tenants.json"


def load_tenants(path=DEFAULT_PATH) -> dict:
    data = json.loads(Path(path).read_text())
    for name, settings in data.items():
        offset = settings.get("utc_offset_minutes")
        if isinstance(offset, bool) or not isinstance(offset, int) or not -720 <= offset <= 840:
            raise ValueError(f"tenant {name}: utc_offset_minutes must be an int between -720 and 840")
    return data

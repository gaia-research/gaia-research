"""Skill-enabled arm for smoke-v1: enforces frontmatter block, name, description, and unquoted colon check."""


def _unquoted_colon_in_value(val: str) -> bool:
    if not val:
        return False
    if (val.startswith('"') and val.endswith('"')) or (val.startswith("'") and val.endswith("'")):
        return False
    return ": " in val or val.endswith(":")


def classify_skill_markdown(text: str) -> bool:
    lines = text.splitlines()
    if len(lines) < 3 or lines[0].strip() != "---":
        return False
    end_idx = None
    for idx in range(1, len(lines)):
        if lines[idx].strip() == "---":
            end_idx = idx
            break
    if end_idx is None:
        return False

    fields: dict[str, str] = {}
    for line in lines[1:end_idx]:
        if not line.strip() or line.lstrip().startswith("#"):
            continue
        if ":" not in line:
            return False
        key, raw_val = line.split(":", 1)
        val = raw_val.strip()
        if _unquoted_colon_in_value(val):
            return False
        unquoted = val[1:-1] if len(val) >= 2 and val[0] == val[-1] and val[0] in {"'", '"'} else val
        fields[key.strip()] = unquoted

    return bool(fields.get("name")) and bool(fields.get("description"))

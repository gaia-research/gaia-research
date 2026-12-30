"""Tiny JSON-schema subset checker: type, required, properties, items, enum, const. No external packages."""
TYPES = {"object": dict, "array": list, "string": str, "boolean": bool, "null": type(None)}


def _typeOk(value, t):
    if t == "integer":
        return isinstance(value, int) and not isinstance(value, bool)
    if t == "number":
        return isinstance(value, (int, float)) and not isinstance(value, bool)
    return isinstance(value, TYPES[t])


def check(value, schema, path="$"):
    """Return a list of error strings (empty list means valid)."""
    errors = []
    t = schema.get("type")
    if t is not None:
        ts = t if isinstance(t, list) else [t]
        if not any(_typeOk(value, x) for x in ts):
            return [f"{path}: expected {ts}, got {type(value).__name__}"]
    if "const" in schema and value != schema["const"]:
        errors.append(f"{path}: expected {schema['const']!r}")
    if "enum" in schema and value not in schema["enum"]:
        errors.append(f"{path}: {value!r} not in {schema['enum']}")
    if isinstance(value, dict):
        for k in schema.get("required", []):
            if k not in value:
                errors.append(f"{path}: missing {k}")
        for k, sub in schema.get("properties", {}).items():
            if k in value:
                errors.extend(check(value[k], sub, f"{path}.{k}"))
    if isinstance(value, list) and "items" in schema:
        for i, item in enumerate(value):
            errors.extend(check(item, schema["items"], f"{path}[{i}]"))
    return errors

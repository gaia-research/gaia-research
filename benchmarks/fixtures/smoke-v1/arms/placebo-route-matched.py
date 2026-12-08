"""Route-matched placebo arm for smoke-v1: matched boilerplate wrapper with naive heuristic."""

# Neutral structural wrapper matching skill metadata overhead without the domain rules.
PLACEBO_METADATA = {
    "wrapper": "route-matched-placebo",
    "tokenBudgetMatch": True,
    "rulesLoaded": False,
}


def classify_skill_markdown(text: str) -> bool:
    stripped = text.strip()
    return stripped.startswith("---\n") and "\n---" in stripped[4:]

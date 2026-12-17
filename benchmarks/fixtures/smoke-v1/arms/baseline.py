"""Baseline arm for smoke-v1: naive delimiter presence check only."""


def classify_skill_markdown(text: str) -> bool:
    return text.startswith("---\n")

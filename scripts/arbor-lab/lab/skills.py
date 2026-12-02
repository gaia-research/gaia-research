"""Install a skill directory byte-identical into ws/.claude/skills/<name>/ and verify it by hash."""
import shutil
from pathlib import Path

from . import hashing


class SkillInstallError(Exception):
    pass


def install(workspace, name: str, source) -> dict:
    """Copy the whole skill directory; return {name, dirSha256, skillMdSha256, files{rel: sha256}}."""
    source = Path(source)
    if not (source / "SKILL.md").is_file():
        raise SkillInstallError(f"{source} has no SKILL.md")
    dest = Path(workspace) / ".claude" / "skills" / name
    if dest.exists():
        raise SkillInstallError(f"{dest} already exists")
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(source, dest, symlinks=True,
                    ignore=shutil.ignore_patterns("__pycache__", "*.pyc", ".DS_Store"))
    srcHash, dstHash = hashing.sha256Dir(source), hashing.sha256Dir(dest)
    if srcHash != dstHash:
        raise SkillInstallError(f"installed copy of {name} differs from source ({srcHash[:12]} vs {dstHash[:12]})")
    return {"name": name, "dirSha256": dstHash, "skillMdSha256": hashing.sha256File(dest / "SKILL.md"),
            "files": hashing.perFileHashes(dest)}


def installAll(workspace, skillNames, skillSpecs: dict) -> list:
    """Install every skill an arm lists. A placebo arm (no skills) creates no .claude/skills directory."""
    return [install(workspace, n, skillSpecs[n]["source"]) for n in skillNames]

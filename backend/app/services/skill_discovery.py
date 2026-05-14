import os
from dataclasses import dataclass
from pathlib import Path

from app.core.errors import ValidationFailure
from app.services.skill_parser import parse_skill_md

DISCOVERY_PATTERNS = ("SKILL.md", "skills/*/SKILL.md")


@dataclass(frozen=True)
class DiscoveredSkill:
    name: str
    description: str
    skill_path: str
    is_internal: bool
    skill_md_preview: str
    readme_preview: str | None


def discover_skills(
    repo_dir: Path,
    skill_path: str | None = None,
    *,
    max_scan_files: int,
    max_skill_md_bytes: int,
    max_readme_bytes: int,
) -> list[DiscoveredSkill]:
    root = repo_dir.resolve()
    if not root.is_dir():
        raise ValidationFailure("Cloned repository directory does not exist.")

    _enforce_scan_limit(root, max_scan_files)
    skill_files = (
        [_specific_skill_file(root, skill_path)]
        if skill_path
        else _discover_supported_skill_files(root)
    )

    if not skill_files:
        raise ValidationFailure("No SKILL.md files found in supported locations.")

    return [
        _build_discovered_skill(root, skill_file, max_skill_md_bytes, max_readme_bytes)
        for skill_file in skill_files
    ]


def _discover_supported_skill_files(root: Path) -> list[Path]:
    found: list[Path] = []
    root_skill = root / "SKILL.md"
    if root_skill.is_file():
        found.append(root_skill)

    skills_dir = root / "skills"
    if skills_dir.is_dir() and not skills_dir.is_symlink():
        for child in sorted(skills_dir.iterdir()):
            skill_file = child / "SKILL.md"
            if child.is_dir() and not child.is_symlink() and skill_file.is_file():
                found.append(skill_file)
    return found


def _specific_skill_file(root: Path, skill_path: str) -> Path:
    normalized = skill_path.strip().strip("/")
    if not normalized:
        raise ValidationFailure("Specific skill path cannot be empty.")
    relative = Path(normalized)
    if relative.is_absolute() or ".." in relative.parts:
        raise ValidationFailure(
            "Specific skill path must be relative and stay inside the repository."
        )
    skill_file = root / (relative.parent if relative.name == "SKILL.md" else relative) / "SKILL.md"
    if not skill_file.is_file():
        raise ValidationFailure("No SKILL.md file found at the specific skill path.")
    return skill_file


def _build_discovered_skill(
    root: Path,
    skill_file: Path,
    max_skill_md_bytes: int,
    max_readme_bytes: int,
) -> DiscoveredSkill:
    skill_content = _read_text_file(
        root=root,
        file_path=skill_file,
        max_bytes=max_skill_md_bytes,
        fail_when_exceeds=True,
    )
    metadata = parse_skill_md(skill_content)
    skill_dir = skill_file.parent
    readme_preview = _read_optional_readme(root, skill_dir, max_readme_bytes)
    return DiscoveredSkill(
        name=metadata.name,
        description=metadata.description,
        skill_path=_skill_path(root, skill_dir),
        is_internal=metadata.is_internal,
        skill_md_preview=skill_content,
        readme_preview=readme_preview,
    )


def _read_optional_readme(root: Path, skill_dir: Path, max_bytes: int) -> str | None:
    for filename in ("README.md", "readme.md"):
        readme_path = skill_dir / filename
        if readme_path.is_file():
            return _read_text_file(
                root=root,
                file_path=readme_path,
                max_bytes=max_bytes,
                fail_when_exceeds=False,
            )
    return None


def _read_text_file(root: Path, file_path: Path, max_bytes: int, *, fail_when_exceeds: bool) -> str:
    _ensure_inside_root(root, file_path)
    if file_path.is_symlink():
        raise ValidationFailure("Refusing to read symlinked files from the repository.")

    file_size = file_path.stat().st_size
    if fail_when_exceeds and file_size > max_bytes:
        raise ValidationFailure("SKILL.md exceeds the maximum allowed size.")

    with file_path.open("rb") as file:
        content = file.read(max_bytes + 1)
    if fail_when_exceeds and len(content) > max_bytes:
        raise ValidationFailure("SKILL.md exceeds the maximum allowed size.")
    return content[:max_bytes].decode("utf-8", errors="replace")


def _ensure_inside_root(root: Path, file_path: Path) -> None:
    try:
        file_path.resolve().relative_to(root)
    except ValueError as exc:
        raise ValidationFailure("Refusing to read files outside the repository.") from exc


def _skill_path(root: Path, skill_dir: Path) -> str:
    relative = skill_dir.resolve().relative_to(root)
    return "." if str(relative) == "." else relative.as_posix()


def _enforce_scan_limit(root: Path, max_scan_files: int) -> None:
    count = 0
    for _, dirs, files in os.walk(root, followlinks=False):
        if ".git" in dirs:
            dirs.remove(".git")
        count += len(files)
        if count > max_scan_files:
            raise ValidationFailure("Repository contains too many files to scan.")

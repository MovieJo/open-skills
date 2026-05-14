import re
from dataclasses import dataclass
from typing import Any

import yaml

from app.core.errors import ValidationFailure

FRONTMATTER_MARKER = "---"
SKILL_NAME_RE = re.compile(r"^[a-z0-9-]+$")


@dataclass(frozen=True)
class SkillMetadata:
    name: str
    description: str
    is_internal: bool = False


def parse_skill_md(content: str) -> SkillMetadata:
    frontmatter = _extract_frontmatter(content)
    try:
        raw = yaml.safe_load(frontmatter) or {}
    except yaml.YAMLError as exc:
        raise ValidationFailure("SKILL.md frontmatter is not valid YAML.") from exc
    if not isinstance(raw, dict):
        raise ValidationFailure("SKILL.md frontmatter must be a YAML object.")
    return validate_skill_metadata(raw)


def validate_skill_metadata(raw: dict[str, Any]) -> SkillMetadata:
    name = raw.get("name")
    description = raw.get("description")
    if not isinstance(name, str) or not name.strip():
        raise ValidationFailure("SKILL.md frontmatter must include a name string.")
    if not isinstance(description, str) or not description.strip():
        raise ValidationFailure("SKILL.md frontmatter must include a description string.")

    normalized_name = name.strip()
    normalized_description = description.strip()
    if len(normalized_name) > 80:
        raise ValidationFailure("Skill name must be at most 80 characters.")
    if not SKILL_NAME_RE.fullmatch(normalized_name):
        raise ValidationFailure("Skill name must use lowercase letters, numbers, and hyphens only.")
    if len(normalized_description) > 2000:
        raise ValidationFailure("Skill description must be at most 2000 characters.")

    metadata = raw.get("metadata")
    is_internal = isinstance(metadata, dict) and metadata.get("internal") is True
    return SkillMetadata(
        name=normalized_name,
        description=normalized_description,
        is_internal=is_internal,
    )


def _extract_frontmatter(content: str) -> str:
    normalized = content.replace("\r\n", "\n")
    if not normalized.startswith(f"{FRONTMATTER_MARKER}\n"):
        raise ValidationFailure("SKILL.md must start with YAML frontmatter.")
    end_marker = f"\n{FRONTMATTER_MARKER}\n"
    end_index = normalized.find(end_marker, len(FRONTMATTER_MARKER) + 1)
    if end_index == -1:
        raise ValidationFailure("SKILL.md frontmatter is not closed.")
    return normalized[len(FRONTMATTER_MARKER) + 1 : end_index]

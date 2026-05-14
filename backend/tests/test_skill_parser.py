import pytest

from app.core.errors import ValidationFailure
from app.services.skill_parser import parse_skill_md


def test_parse_skill_md_extracts_required_metadata() -> None:
    metadata = parse_skill_md(
        """---
name: pr-review
description: Review pull requests using team conventions.
metadata:
  internal: true
---

# Body
"""
    )

    assert metadata.name == "pr-review"
    assert metadata.description == "Review pull requests using team conventions."
    assert metadata.is_internal is True


@pytest.mark.parametrize(
    "content",
    [
        "# No frontmatter",
        "---\nname: Missing description\n---\n",
        "---\nname: Bad_Name\ndescription: Invalid name\n---\n",
    ],
)
def test_parse_skill_md_rejects_invalid_metadata(content: str) -> None:
    with pytest.raises(ValidationFailure):
        parse_skill_md(content)

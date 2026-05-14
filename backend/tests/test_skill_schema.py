from datetime import UTC, datetime
from uuid import uuid4

from app.schemas.skill import SkillListItem


def test_skill_list_item_excludes_preview_fields() -> None:
    item = SkillListItem(
        id=uuid4(),
        repo_id=uuid4(),
        name="find-skills",
        description="Find useful skills.",
        skill_path="skills/find-skills",
        category="discovery",
        tags=["demo"],
        is_internal=False,
        status="active",
        last_checked_at=datetime.now(UTC),
        last_commit_sha="abc123",
        last_error=None,
        copy_count=0,
        created_at=datetime.now(UTC),
        updated_at=datetime.now(UTC),
        repo_display_name="Demo",
        repo_url="https://github.com/vercel-labs/skills",
        repo_branch="main",
    )

    dumped = item.model_dump()

    assert "skill_md_preview" not in dumped
    assert "readme_preview" not in dumped

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator

from app.schemas.repo import RepoRead


class SkillUpdate(BaseModel):
    category: str | None = Field(default=None, max_length=255)
    tags: list[str] | None = None
    status: str | None = Field(default=None, max_length=50)

    @field_validator("tags")
    @classmethod
    def normalize_tags(cls, value: list[str] | None) -> list[str] | None:
        if value is None:
            return None
        seen: set[str] = set()
        tags: list[str] = []
        for tag in value:
            normalized = tag.strip()
            if normalized and normalized not in seen:
                seen.add(normalized)
                tags.append(normalized)
        return tags


class SkillRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    repo_id: uuid.UUID
    name: str
    description: str
    skill_path: str
    readme_preview: str | None
    skill_md_preview: str | None
    category: str | None
    tags: list[str]
    is_internal: bool
    status: str
    last_checked_at: datetime | None
    last_commit_sha: str | None
    last_error: str | None
    copy_count: int
    created_at: datetime
    updated_at: datetime


class SkillListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    repo_id: uuid.UUID
    name: str
    description: str
    skill_path: str
    category: str | None
    tags: list[str]
    is_internal: bool
    status: str
    last_checked_at: datetime | None
    last_commit_sha: str | None
    last_error: str | None
    copy_count: int
    created_at: datetime
    updated_at: datetime
    repo_display_name: str | None = None
    repo_url: str
    repo_branch: str


class SkillDetail(SkillRead):
    repo: RepoRead


class SkillCopyRequest(BaseModel):
    agent: str | None = Field(default="codex", max_length=100)
    is_global: bool = True


class SkillCopyResponse(BaseModel):
    command: str
    copy_count: int
    command_kind: str
    compatibility_ok: bool
    compatibility_message: str

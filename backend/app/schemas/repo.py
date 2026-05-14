import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict, Field, field_validator


class RepoCreate(BaseModel):
    repo_url: str = Field(min_length=1, max_length=4000)
    branch: str = Field(default="main", min_length=1, max_length=255)
    skill_path: str | None = Field(default=None, max_length=2000)
    display_name: str | None = Field(default=None, max_length=500)
    description: str | None = None
    owner_label: str | None = Field(default=None, max_length=500)
    tags: list[str] = Field(default_factory=list)
    category: str | None = Field(default=None, max_length=255)

    @field_validator("tags")
    @classmethod
    def normalize_tags(cls, value: list[str]) -> list[str]:
        seen: set[str] = set()
        tags: list[str] = []
        for tag in value:
            normalized = tag.strip()
            if normalized and normalized not in seen:
                seen.add(normalized)
                tags.append(normalized)
        return tags


class RepoUpdate(BaseModel):
    display_name: str | None = Field(default=None, max_length=500)
    description: str | None = None
    owner_label: str | None = Field(default=None, max_length=500)
    status: str | None = Field(default=None, max_length=50)


class RepoRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    repo_url: str
    branch: str
    skill_path: str | None
    display_name: str | None
    description: str | None
    owner_label: str | None
    status: str
    last_checked_at: datetime | None
    last_commit_sha: str | None
    last_error: str | None
    created_at: datetime
    updated_at: datetime


class RepoListItem(RepoRead):
    skill_count: int = 0

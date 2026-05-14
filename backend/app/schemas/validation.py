from pydantic import BaseModel, Field


class RepoValidationRequest(BaseModel):
    repo_url: str = Field(min_length=1, max_length=4000)
    branch: str = Field(default="main", min_length=1, max_length=255)
    skill_path: str | None = Field(default=None, max_length=2000)


class ValidatedSkill(BaseModel):
    name: str
    description: str
    skill_path: str
    is_internal: bool


class RepoValidationResponse(BaseModel):
    ok: bool
    commit_sha: str | None = None
    skills: list[ValidatedSkill] = Field(default_factory=list)
    error: str | None = None

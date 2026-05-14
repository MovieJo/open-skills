from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.auth import CurrentUser, require_admin
from app.core.errors import ValidationFailure
from app.schemas.validation import RepoValidationRequest, RepoValidationResponse, ValidatedSkill
from app.services.repo_service import validate_repository

router = APIRouter(tags=["validation"])
AdminDep = Annotated[CurrentUser, Depends(require_admin)]


@router.post("/validate-repo", response_model=RepoValidationResponse)
def validate_repo(payload: RepoValidationRequest, _admin: AdminDep) -> RepoValidationResponse:
    try:
        result = validate_repository(payload.repo_url, payload.branch, payload.skill_path)
    except ValidationFailure as exc:
        return RepoValidationResponse(ok=False, error=str(exc))

    return RepoValidationResponse(
        ok=True,
        commit_sha=result.commit_sha,
        skills=[
            ValidatedSkill(
                name=skill.name,
                description=skill.description,
                skill_path=skill.skill_path,
                is_internal=skill.is_internal,
            )
            for skill in result.skills
        ],
    )

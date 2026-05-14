import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from app.core.auth import CurrentUser, require_admin
from app.core.config import settings
from app.core.errors import ValidationFailure
from app.db.session import get_db
from app.schemas.skill import (
    SkillCopyRequest,
    SkillCopyResponse,
    SkillDetail,
    SkillListItem,
    SkillRead,
    SkillUpdate,
)
from app.services.analytics_service import record_skill_search
from app.services.skill_service import get_skill, list_skills, record_install_copy, update_skill

router = APIRouter(prefix="/skills", tags=["skills"])
SessionDep = Annotated[Session, Depends(get_db)]
AdminDep = Annotated[CurrentUser, Depends(require_admin)]
StatusQuery = Annotated[str | None, Query(alias="status")]
LimitQuery = Annotated[int, Query(ge=1, le=settings.api_max_limit)]
OffsetQuery = Annotated[int, Query(ge=0)]


@router.get("", response_model=list[SkillListItem])
def get_skills(
    db: SessionDep,
    q: str | None = None,
    tag: str | None = None,
    category: str | None = None,
    repo_id: uuid.UUID | None = None,
    status_filter: StatusQuery = "active",
    sort: str = "recently_added",
    limit: LimitQuery = settings.api_default_limit,
    offset: OffsetQuery = 0,
) -> list[SkillListItem]:
    if q:
        record_skill_search(db, q)
    return list_skills(
        db,
        q=q,
        tag=tag,
        category=category,
        repo_id=repo_id,
        status=None if status_filter == "all" else status_filter,
        sort=sort,
        limit=limit,
        offset=offset,
    )


@router.get("/{skill_id}", response_model=SkillDetail)
def get_skill_detail(skill_id: uuid.UUID, db: SessionDep) -> SkillDetail:
    skill = _get_skill_or_404(db, skill_id)
    return SkillDetail.model_validate(skill)


@router.patch("/{skill_id}", response_model=SkillRead)
def patch_skill(
    skill_id: uuid.UUID,
    skill_update: SkillUpdate,
    db: SessionDep,
    _admin: AdminDep,
) -> SkillRead:
    skill = _get_skill_or_404(db, skill_id)
    updated = update_skill(db, skill, skill_update)
    return SkillRead.model_validate(updated)


@router.post("/{skill_id}/copy", response_model=SkillCopyResponse)
def copy_install_command(
    skill_id: uuid.UUID,
    copy_request: SkillCopyRequest,
    db: SessionDep,
) -> SkillCopyResponse:
    skill = _get_skill_or_404(db, skill_id)
    try:
        return record_install_copy(db, skill, copy_request)
    except ValidationFailure as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


def _get_skill_or_404(db: Session, skill_id: uuid.UUID):
    skill = get_skill(db, skill_id)
    if skill is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Skill not found.")
    return skill

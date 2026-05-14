import uuid
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.auth import CurrentUser, require_admin
from app.core.config import settings
from app.core.errors import ValidationFailure
from app.db.session import get_db
from app.models.repo import RegisteredRepo
from app.models.skill import Skill
from app.schemas.repo import RepoCreate, RepoListItem, RepoRead, RepoUpdate
from app.services.repo_service import refresh_repo, register_repo, update_repo

router = APIRouter(prefix="/repos", tags=["repos"])
SessionDep = Annotated[Session, Depends(get_db)]
AdminDep = Annotated[CurrentUser, Depends(require_admin)]
LimitQuery = Annotated[int, Query(ge=1, le=settings.api_max_limit)]
OffsetQuery = Annotated[int, Query(ge=0)]


@router.get("", response_model=list[RepoListItem])
def list_repos(
    db: SessionDep,
    limit: LimitQuery = settings.api_default_limit,
    offset: OffsetQuery = 0,
) -> list[RepoListItem]:
    statement = (
        select(RegisteredRepo, func.count(Skill.id))
        .outerjoin(Skill)
        .group_by(RegisteredRepo.id)
        .order_by(RegisteredRepo.created_at.desc())
        .limit(limit)
        .offset(offset)
    )
    rows = db.execute(statement).all()
    return [
        RepoListItem.model_validate(repo).model_copy(update={"skill_count": skill_count})
        for repo, skill_count in rows
    ]


@router.post("", response_model=RepoRead, status_code=status.HTTP_201_CREATED)
def create_repo(repo_create: RepoCreate, db: SessionDep, _admin: AdminDep) -> RegisteredRepo:
    try:
        return register_repo(db, repo_create)
    except ValidationFailure as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


@router.get("/{repo_id}", response_model=RepoRead)
def get_repo(repo_id: uuid.UUID, db: SessionDep) -> RegisteredRepo:
    return _get_repo_or_404(db, repo_id)


@router.patch("/{repo_id}", response_model=RepoRead)
def patch_repo(
    repo_id: uuid.UUID,
    repo_update: RepoUpdate,
    db: SessionDep,
    _admin: AdminDep,
) -> RegisteredRepo:
    repo = _get_repo_or_404(db, repo_id)
    return update_repo(db, repo, repo_update)


@router.delete("/{repo_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_repo(repo_id: uuid.UUID, db: SessionDep, _admin: AdminDep) -> Response:
    repo = _get_repo_or_404(db, repo_id)
    db.delete(repo)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/{repo_id}/refresh", response_model=RepoRead)
def refresh_registered_repo(
    repo_id: uuid.UUID,
    db: SessionDep,
    _admin: AdminDep,
) -> RegisteredRepo:
    repo = _get_repo_or_404(db, repo_id)
    try:
        return refresh_repo(db, repo)
    except ValidationFailure as exc:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail=str(exc)) from exc


def _get_repo_or_404(db: Session, repo_id: uuid.UUID) -> RegisteredRepo:
    repo = db.get(RegisteredRepo, repo_id)
    if repo is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Repository not found.")
    return repo

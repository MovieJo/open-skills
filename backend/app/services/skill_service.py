import uuid

from sqlalchemy import Select, or_, select
from sqlalchemy.orm import Session, joinedload

from app.core.config import settings
from app.models.install_copy import InstallCommandCopy
from app.models.repo import RegisteredRepo
from app.models.skill import Skill
from app.schemas.skill import (
    SkillCopyRequest,
    SkillCopyResponse,
    SkillListItem,
    SkillUpdate,
)
from app.services.install_command import (
    build_install_command,
    validate_install_command_compatibility,
)


def list_skills(
    db: Session,
    *,
    q: str | None = None,
    tag: str | None = None,
    category: str | None = None,
    repo_id: uuid.UUID | None = None,
    status: str | None = "active",
    sort: str = "recently_added",
    limit: int | None = None,
    offset: int = 0,
) -> list[SkillListItem]:
    statement = select(
        Skill,
        RegisteredRepo.display_name,
        RegisteredRepo.repo_url,
        RegisteredRepo.branch,
    ).join(RegisteredRepo)
    statement = _apply_skill_filters(statement, q, tag, category, repo_id, status)
    statement = _apply_skill_sort(statement, sort)
    statement = statement.limit(limit or settings.api_default_limit).offset(offset)

    rows = db.execute(statement).all()
    skill_items: list[SkillListItem] = []
    for skill, display_name, repo_url, branch in rows:
        skill_items.append(
            SkillListItem(
                id=skill.id,
                repo_id=skill.repo_id,
                name=skill.name,
                description=skill.description,
                skill_path=skill.skill_path,
                category=skill.category,
                tags=skill.tags,
                is_internal=skill.is_internal,
                status=skill.status,
                last_checked_at=skill.last_checked_at,
                last_commit_sha=skill.last_commit_sha,
                last_error=skill.last_error,
                copy_count=skill.copy_count,
                created_at=skill.created_at,
                updated_at=skill.updated_at,
                repo_display_name=display_name,
                repo_url=repo_url,
                repo_branch=branch,
            )
        )
    return skill_items


def get_skill(db: Session, skill_id: uuid.UUID) -> Skill | None:
    return db.scalar(select(Skill).options(joinedload(Skill.repo)).where(Skill.id == skill_id))


def update_skill(db: Session, skill: Skill, skill_update: SkillUpdate) -> Skill:
    changes = skill_update.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(skill, field, value)
    db.commit()
    db.refresh(skill)
    return skill


def record_install_copy(
    db: Session,
    skill: Skill,
    copy_request: SkillCopyRequest,
) -> SkillCopyResponse:
    agent = (copy_request.agent or settings.default_agent).strip()
    command = build_install_command(
        repo_url=skill.repo.repo_url,
        skill_name=skill.name,
        agent=agent,
        is_global=copy_request.is_global,
        branch=skill.repo.branch,
        skill_path=skill.skill_path,
    )
    compatibility = validate_install_command_compatibility(command)
    skill.copy_count += 1
    db.add(
        InstallCommandCopy(
            skill_id=skill.id,
            agent=agent,
            is_global=copy_request.is_global,
        )
    )
    db.commit()
    db.refresh(skill)
    return SkillCopyResponse(
        command=command,
        copy_count=skill.copy_count,
        command_kind=compatibility.command_kind,
        compatibility_ok=compatibility.ok,
        compatibility_message=compatibility.message,
    )


def _apply_skill_filters(
    statement: Select[tuple[Skill, str | None, str, str]],
    q: str | None,
    tag: str | None,
    category: str | None,
    repo_id: uuid.UUID | None,
    status: str | None,
) -> Select[tuple[Skill, str | None, str, str]]:
    if q:
        like = f"%{q}%"
        statement = statement.where(
            or_(
                Skill.name.ilike(like),
                Skill.description.ilike(like),
                Skill.category.ilike(like),
                RegisteredRepo.display_name.ilike(like),
                Skill.tags.contains([q]),
            )
        )
    if tag:
        statement = statement.where(Skill.tags.contains([tag]))
    if category:
        statement = statement.where(Skill.category == category)
    if repo_id:
        statement = statement.where(Skill.repo_id == repo_id)
    if status:
        statement = statement.where(Skill.status == status)
    return statement


def _apply_skill_sort(
    statement: Select[tuple[Skill, str | None, str, str]],
    sort: str,
) -> Select[tuple[Skill, str | None, str, str]]:
    if sort == "name":
        return statement.order_by(Skill.name.asc())
    if sort == "copy_count":
        return statement.order_by(Skill.copy_count.desc(), Skill.created_at.desc())
    if sort == "recently_verified":
        return statement.order_by(Skill.last_checked_at.desc().nullslast())
    return statement.order_by(Skill.created_at.desc())

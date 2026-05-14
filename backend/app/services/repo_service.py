import uuid
from dataclasses import dataclass
from datetime import UTC, datetime

from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.errors import ValidationFailure
from app.models.repo import RegisteredRepo
from app.models.skill import Skill
from app.schemas.repo import RepoCreate, RepoUpdate
from app.services.git_service import clone_repo
from app.services.skill_discovery import DiscoveredSkill, discover_skills


@dataclass(frozen=True)
class RepositoryValidation:
    commit_sha: str
    skills: list[DiscoveredSkill]


def validate_repository(repo_url: str, branch: str, skill_path: str | None) -> RepositoryValidation:
    with clone_repo(repo_url, branch) as cloned:
        skills = discover_skills(
            cloned.path,
            skill_path,
            max_scan_files=settings.git_max_scan_files,
            max_skill_md_bytes=settings.git_max_skill_md_bytes,
            max_readme_bytes=settings.git_max_readme_bytes,
        )
        return RepositoryValidation(commit_sha=cloned.commit_sha, skills=skills)


def register_repo(db: Session, repo_create: RepoCreate) -> RegisteredRepo:
    validation = validate_repository(
        repo_create.repo_url,
        repo_create.branch,
        repo_create.skill_path,
    )
    now = datetime.now(UTC)
    repo = RegisteredRepo(
        repo_url=repo_create.repo_url.strip(),
        branch=repo_create.branch.strip(),
        skill_path=repo_create.skill_path.strip() if repo_create.skill_path else None,
        display_name=repo_create.display_name,
        description=repo_create.description,
        owner_label=repo_create.owner_label,
        status="active",
        last_checked_at=now,
        last_commit_sha=validation.commit_sha,
        last_error=None,
    )
    db.add(repo)
    try:
        db.flush()
    except IntegrityError as exc:
        db.rollback()
        raise ValidationFailure(
            "Repository with the same URL and branch is already registered."
        ) from exc

    for discovered in validation.skills:
        repo.skills.append(
            _new_skill(
                repo_id=repo.id,
                discovered=discovered,
                commit_sha=validation.commit_sha,
                checked_at=now,
                tags=repo_create.tags,
                category=repo_create.category,
            )
        )
    db.commit()
    db.refresh(repo)
    return repo


def update_repo(db: Session, repo: RegisteredRepo, repo_update: RepoUpdate) -> RegisteredRepo:
    changes = repo_update.model_dump(exclude_unset=True)
    for field, value in changes.items():
        setattr(repo, field, value)
    db.commit()
    db.refresh(repo)
    return repo


def refresh_repo(db: Session, repo: RegisteredRepo) -> RegisteredRepo:
    now = datetime.now(UTC)
    try:
        validation = validate_repository(repo.repo_url, repo.branch, repo.skill_path)
    except ValidationFailure as exc:
        repo.last_checked_at = now
        repo.last_error = str(exc)
        db.commit()
        db.refresh(repo)
        raise

    repo.last_checked_at = now
    repo.last_commit_sha = validation.commit_sha
    repo.last_error = None
    repo.status = "active"
    _sync_skills(db, repo, validation.skills, validation.commit_sha, now)
    db.commit()
    db.refresh(repo)
    return repo


def _sync_skills(
    db: Session,
    repo: RegisteredRepo,
    discovered_skills: list[DiscoveredSkill],
    commit_sha: str,
    checked_at: datetime,
) -> None:
    existing_by_name = {skill.name: skill for skill in repo.skills}
    seen_names: set[str] = set()

    for discovered in discovered_skills:
        seen_names.add(discovered.name)
        existing = existing_by_name.get(discovered.name)
        if existing is None:
            db.add(
                _new_skill(
                    repo_id=repo.id,
                    discovered=discovered,
                    commit_sha=commit_sha,
                    checked_at=checked_at,
                    tags=[],
                    category=None,
                )
            )
            continue
        existing.description = discovered.description
        existing.skill_path = discovered.skill_path
        existing.readme_preview = discovered.readme_preview
        existing.skill_md_preview = discovered.skill_md_preview
        existing.is_internal = discovered.is_internal
        existing.status = "active"
        existing.last_checked_at = checked_at
        existing.last_commit_sha = commit_sha
        existing.last_error = None

    for skill in repo.skills:
        if skill.name not in seen_names:
            skill.status = "inactive"
            skill.last_checked_at = checked_at
            skill.last_commit_sha = commit_sha
            skill.last_error = "Skill was not found during the latest refresh."


def _new_skill(
    *,
    repo_id: uuid.UUID,
    discovered: DiscoveredSkill,
    commit_sha: str,
    checked_at: datetime,
    tags: list[str],
    category: str | None,
) -> Skill:
    return Skill(
        repo_id=repo_id,
        name=discovered.name,
        description=discovered.description,
        skill_path=discovered.skill_path,
        readme_preview=discovered.readme_preview,
        skill_md_preview=discovered.skill_md_preview,
        category=category,
        tags=tags,
        is_internal=discovered.is_internal,
        status="active",
        last_checked_at=checked_at,
        last_commit_sha=commit_sha,
        last_error=None,
    )

from sqlalchemy import desc, func, select
from sqlalchemy.orm import Session

from app.models.analytics import AnalyticsEvent
from app.models.install_copy import InstallCommandCopy
from app.models.repo import RegisteredRepo
from app.models.skill import Skill
from app.schemas.analytics import DashboardSkill, DashboardStats, PageViewCreate

PAGE_VIEW_EVENT = "page_view"
SKILL_SEARCH_EVENT = "skill_search"


def record_page_view(db: Session, payload: PageViewCreate) -> None:
    db.add(
        AnalyticsEvent(
            event_type=PAGE_VIEW_EVENT,
            visitor_id=payload.visitor_id,
            path=payload.path,
        )
    )
    db.commit()


def record_skill_search(db: Session, query: str) -> None:
    normalized = query.strip()
    if not normalized:
        return
    db.add(AnalyticsEvent(event_type=SKILL_SEARCH_EVENT, search_query=normalized))
    db.commit()


def get_dashboard_stats(db: Session, popular_limit: int = 10) -> DashboardStats:
    visitor_count = db.scalar(
        select(func.count(func.distinct(AnalyticsEvent.visitor_id))).where(
            AnalyticsEvent.event_type == PAGE_VIEW_EVENT,
            AnalyticsEvent.visitor_id.is_not(None),
        )
    )
    page_view_count = db.scalar(
        select(func.count(AnalyticsEvent.id)).where(AnalyticsEvent.event_type == PAGE_VIEW_EVENT)
    )
    skill_search_count = db.scalar(
        select(func.count(AnalyticsEvent.id)).where(AnalyticsEvent.event_type == SKILL_SEARCH_EVENT)
    )
    download_count = db.scalar(select(func.count(InstallCommandCopy.id)))
    popular_rows = db.execute(
        select(Skill, RegisteredRepo.display_name, RegisteredRepo.repo_url)
        .join(RegisteredRepo)
        .order_by(desc(Skill.copy_count), Skill.name.asc())
        .limit(popular_limit)
    ).all()

    return DashboardStats(
        visitor_count=visitor_count or 0,
        page_view_count=page_view_count or 0,
        skill_search_count=skill_search_count or 0,
        download_count=download_count or 0,
        popular_skills=[
            DashboardSkill(
                id=str(skill.id),
                name=skill.name,
                description=skill.description,
                repo_display_name=display_name,
                repo_url=repo_url,
                copy_count=skill.copy_count,
            )
            for skill, display_name, repo_url in popular_rows
        ],
    )

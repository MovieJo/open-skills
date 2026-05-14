from typing import Annotated

from fastapi import APIRouter, Depends, status
from sqlalchemy.orm import Session

from app.core.auth import CurrentUser, require_admin
from app.db.session import get_db
from app.schemas.analytics import DashboardStats, PageViewCreate
from app.services.analytics_service import get_dashboard_stats, record_page_view

router = APIRouter(tags=["analytics"])
SessionDep = Annotated[Session, Depends(get_db)]
AdminDep = Annotated[CurrentUser, Depends(require_admin)]


@router.post("/analytics/page-view", status_code=status.HTTP_204_NO_CONTENT)
def create_page_view(payload: PageViewCreate, db: SessionDep) -> None:
    record_page_view(db, payload)


@router.get("/dashboard", response_model=DashboardStats)
def read_dashboard(db: SessionDep, _admin: AdminDep) -> DashboardStats:
    return get_dashboard_stats(db, popular_limit=10)

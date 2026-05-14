from pydantic import BaseModel, Field


class PageViewCreate(BaseModel):
    visitor_id: str = Field(min_length=1, max_length=128)
    path: str = Field(min_length=1, max_length=2000)


class DashboardSkill(BaseModel):
    id: str
    name: str
    description: str
    repo_display_name: str | None
    repo_url: str
    copy_count: int


class DashboardStats(BaseModel):
    visitor_count: int
    page_view_count: int
    skill_search_count: int
    download_count: int
    popular_skills: list[DashboardSkill]

from fastapi import APIRouter

from app.api.routes import analytics, auth, repos, skills, validation

api_router = APIRouter(prefix="/api")
api_router.include_router(auth.router)
api_router.include_router(analytics.router)
api_router.include_router(repos.router)
api_router.include_router(skills.router)
api_router.include_router(validation.router)

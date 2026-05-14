from fastapi import APIRouter

from app.api.routes import repos, skills, validation

api_router = APIRouter(prefix="/api")
api_router.include_router(repos.router)
api_router.include_router(skills.router)
api_router.include_router(validation.router)

from typing import Annotated

from fastapi import APIRouter, Depends

from app.core.auth import CurrentUser, get_current_user
from app.schemas.auth import CurrentUserRead

router = APIRouter(prefix="/auth", tags=["auth"])
UserDep = Annotated[CurrentUser, Depends(get_current_user)]


@router.get("/me", response_model=CurrentUserRead)
def read_current_user(user: UserDep) -> CurrentUserRead:
    return CurrentUserRead(
        username=user.username,
        email=user.email,
        groups=user.groups,
        is_admin=user.is_admin,
    )

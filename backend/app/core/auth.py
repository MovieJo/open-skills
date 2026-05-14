from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends, Header, HTTPException, status

from app.core.config import settings


@dataclass(frozen=True)
class CurrentUser:
    username: str
    email: str | None
    groups: list[str]
    is_admin: bool


def get_current_user(
    forwarded_user: Annotated[str | None, Header(alias="X-Forwarded-User")] = None,
    forwarded_email: Annotated[str | None, Header(alias="X-Forwarded-Email")] = None,
    forwarded_groups: Annotated[str | None, Header(alias="X-Forwarded-Groups")] = None,
) -> CurrentUser:
    groups = _parse_groups(forwarded_groups)
    if not forwarded_user and settings.app_env == "local":
        return CurrentUser(
            username="local-dev",
            email=None,
            groups=[settings.admin_group_key],
            is_admin=True,
        )

    if settings.admin_auth_enabled and not forwarded_user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication headers are required.",
        )

    username = forwarded_user or "anonymous"
    is_admin = settings.admin_group_key in groups
    return CurrentUser(
        username=username,
        email=forwarded_email,
        groups=groups,
        is_admin=is_admin,
    )


def require_admin(user: Annotated[CurrentUser, Depends(get_current_user)]) -> CurrentUser:
    if not user.is_admin:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Administrator privileges are required.",
        )
    return user


def _parse_groups(value: str | None) -> list[str]:
    if not value:
        return []
    return [group.strip() for group in value.replace(";", ",").split(",") if group.strip()]

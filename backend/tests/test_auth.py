import pytest
from fastapi import HTTPException

from app.core.auth import CurrentUser, get_current_user, require_admin
from app.core.config import settings


def test_current_user_reads_oauth_proxy_headers(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "app_env", "production")
    monkeypatch.setattr(settings, "admin_auth_enabled", True)
    monkeypatch.setattr(settings, "admin_group_key", "open-skills-admins")

    user = get_current_user(
        forwarded_user="alice",
        forwarded_email="alice@example.com",
        forwarded_groups="engineering, open-skills-admins",
    )

    assert user.username == "alice"
    assert user.email == "alice@example.com"
    assert user.groups == ["engineering", "open-skills-admins"]
    assert user.is_admin is True


def test_current_user_requires_headers_when_auth_enabled(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "app_env", "production")
    monkeypatch.setattr(settings, "admin_auth_enabled", True)

    with pytest.raises(HTTPException) as exc_info:
        get_current_user()

    assert exc_info.value.status_code == 401


def test_local_environment_falls_back_to_admin_user(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(settings, "app_env", "local")
    monkeypatch.setattr(settings, "admin_group_key", "open-skills-admins")

    user = get_current_user()

    assert user.username == "local-dev"
    assert user.is_admin is True


def test_require_admin_rejects_non_admin() -> None:
    user = CurrentUser(username="bob", email=None, groups=["engineering"], is_admin=False)

    with pytest.raises(HTTPException) as exc_info:
        require_admin(user)

    assert exc_info.value.status_code == 403

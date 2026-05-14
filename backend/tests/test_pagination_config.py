from app.core.config import settings


def test_api_limit_settings_are_bounded() -> None:
    assert settings.api_default_limit > 0
    assert settings.api_default_limit <= settings.api_max_limit
    assert settings.api_max_limit <= 500


def test_git_clone_concurrency_settings_are_bounded() -> None:
    assert settings.git_clone_max_concurrency > 0
    assert settings.git_clone_max_concurrency <= 10
    assert settings.git_clone_queue_timeout_seconds > 0

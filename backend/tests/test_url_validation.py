import socket

import pytest

from app.core.errors import ValidationFailure
from app.utils.url_validation import validate_repo_url


def test_validate_repo_url_accepts_https(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(socket, "getaddrinfo", lambda *args, **kwargs: [])

    validate_repo_url("https://github.com/org/agent-skills.git")


def test_validate_repo_url_accepts_scp_like_ssh() -> None:
    validate_repo_url("git@github.company.com:platform/agent-skills.git")


@pytest.mark.parametrize(
    "repo_url",
    [
        "file:///tmp/repo",
        "https://localhost/org/repo",
        "http://127.0.0.1/org/repo",
        "https://10.0.0.5/org/repo",
        "ftp://github.com/org/repo",
    ],
)
def test_validate_repo_url_rejects_unsafe_urls(repo_url: str) -> None:
    with pytest.raises(ValidationFailure):
        validate_repo_url(repo_url)


def test_validate_repo_url_rejects_hosts_resolving_to_private_ip(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    monkeypatch.setattr(
        socket,
        "getaddrinfo",
        lambda *args, **kwargs: [
            (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("192.168.1.10", 443))
        ],
    )

    with pytest.raises(ValidationFailure):
        validate_repo_url("https://example.internal/org/repo")

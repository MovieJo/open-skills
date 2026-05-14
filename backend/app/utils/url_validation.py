import ipaddress
import re
import socket
from urllib.parse import urlparse

from app.core.errors import ValidationFailure

PRIVATE_NETWORKS = tuple(
    ipaddress.ip_network(cidr)
    for cidr in (
        "10.0.0.0/8",
        "172.16.0.0/12",
        "192.168.0.0/16",
        "127.0.0.0/8",
        "169.254.0.0/16",
        "::1/128",
        "fc00::/7",
        "fe80::/10",
    )
)

SCP_LIKE_SSH_RE = re.compile(r"^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+:.+$")
LOCALHOST_NAMES = {"localhost", "localhost.localdomain"}


def validate_repo_url(repo_url: str) -> None:
    candidate = repo_url.strip()
    if not candidate:
        raise ValidationFailure("Repository URL is required.")
    if candidate.lower().startswith("file://"):
        raise ValidationFailure("file:// repository URLs are not allowed.")
    if SCP_LIKE_SSH_RE.match(candidate):
        return

    parsed = urlparse(candidate)
    scheme = parsed.scheme.lower()
    if scheme in {"ssh", "git+ssh"}:
        if not parsed.hostname:
            raise ValidationFailure("SSH repository URL must include a host.")
        return
    if scheme not in {"http", "https"}:
        raise ValidationFailure("Repository URL must be HTTPS, HTTP, or SSH.")
    if not parsed.hostname:
        raise ValidationFailure("Repository URL must include a host.")

    _reject_private_http_host(parsed.hostname)


def _reject_private_http_host(hostname: str) -> None:
    normalized = hostname.strip("[]").lower().rstrip(".")
    if normalized in LOCALHOST_NAMES or normalized.endswith(".localhost"):
        raise ValidationFailure("HTTP repository URLs pointing to localhost are not allowed.")
    if _is_private_host(normalized):
        raise ValidationFailure(
            "HTTP repository URLs pointing to private IP ranges are not allowed."
        )

    try:
        addresses = socket.getaddrinfo(normalized, None, proto=socket.IPPROTO_TCP)
    except socket.gaierror:
        return

    for address in addresses:
        ip_text = str(address[4][0])
        if _is_private_host(ip_text):
            raise ValidationFailure("HTTP repository host resolves to a private IP range.")


def _is_private_host(hostname: str) -> bool:
    try:
        ip_address = ipaddress.ip_address(hostname)
    except ValueError:
        return False
    return any(ip_address in network for network in PRIVATE_NETWORKS)

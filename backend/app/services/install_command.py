import shlex
from dataclasses import dataclass
from urllib.parse import urlparse

from app.core.errors import ValidationFailure

HERMES_AGENT = "hermes"


def build_install_command(
    repo_url: str,
    skill_name: str,
    agent: str | None = "codex",
    is_global: bool = True,
    branch: str | None = None,
    skill_path: str | None = None,
) -> str:
    if agent == HERMES_AGENT:
        return build_hermes_install_command(
            repo_url=repo_url,
            branch=branch,
            skill_path=skill_path,
        )

    command = ["npx", "skills", "add", repo_url, "--skill", skill_name]
    if is_global:
        command.append("-g")
    if agent:
        command.extend(["-a", agent])
    command.append("-y")
    return " ".join(shlex.quote(part) for part in command)


def build_hermes_install_command(
    *,
    repo_url: str,
    branch: str | None,
    skill_path: str | None,
) -> str:
    skill_md_url = build_raw_skill_md_url(repo_url, branch or "main", skill_path or ".")
    command = ["hermes", "skills", "install", skill_md_url]
    return " ".join(shlex.quote(part) for part in command)


def build_raw_skill_md_url(repo_url: str, branch: str, skill_path: str) -> str:
    normalized_path = "" if skill_path == "." else skill_path.strip("/")
    suffix = f"{normalized_path}/SKILL.md" if normalized_path else "SKILL.md"
    parsed = urlparse(repo_url.rstrip("/"))
    host = parsed.netloc.lower()
    path_parts = [part for part in parsed.path.strip("/").removesuffix(".git").split("/") if part]

    if host == "github.com" and len(path_parts) >= 2:
        owner, repo = path_parts[:2]
        return f"https://raw.githubusercontent.com/{owner}/{repo}/{branch}/{suffix}"
    if host == "gitlab.com" and len(path_parts) >= 2:
        project = "/".join(path_parts)
        return f"https://gitlab.com/{project}/-/raw/{branch}/{suffix}"
    raise ValidationFailure(
        "Hermes install command requires a public GitHub or GitLab HTTPS repository URL."
    )


@dataclass(frozen=True)
class InstallCommandCompatibility:
    ok: bool
    command_kind: str
    message: str


def validate_install_command_compatibility(command: str) -> InstallCommandCompatibility:
    try:
        parts = shlex.split(command)
    except ValueError:
        return InstallCommandCompatibility(
            ok=False,
            command_kind="unknown",
            message="Command cannot be parsed as shell arguments.",
        )
    if parts[:3] == ["npx", "skills", "add"]:
        has_skill = _has_option_value(parts, "--skill") or _has_option_value(parts, "-s")
        has_yes = "-y" in parts or "--yes" in parts
        if has_skill and has_yes:
            return InstallCommandCompatibility(
                ok=True,
                command_kind="skills-cli",
                message="Compatible with documented npx skills add options.",
            )
    if parts[:3] == ["hermes", "skills", "install"]:
        has_source = len(parts) >= 4 and parts[3].startswith("https://")
        if has_source:
            return InstallCommandCompatibility(
                ok=True,
                command_kind="hermes",
                message="Compatible with documented hermes skills install URL flow.",
            )
    return InstallCommandCompatibility(
        ok=False,
        command_kind="unknown",
        message="Command does not match a supported install command shape.",
    )


def _has_option_value(parts: list[str], option: str) -> bool:
    if option not in parts:
        return False
    next_index = parts.index(option) + 1
    return next_index < len(parts) and not parts[next_index].startswith("-")

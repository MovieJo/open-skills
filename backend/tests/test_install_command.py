import pytest

from app.core.errors import ValidationFailure
from app.services.install_command import (
    build_install_command,
    build_raw_skill_md_url,
    validate_install_command_compatibility,
)


def test_build_install_command_defaults_to_codex_global() -> None:
    command = build_install_command("https://github.com/org/agent-skills", "pr-review")

    assert command == (
        "npx skills add https://github.com/org/agent-skills --skill pr-review -g -a codex -y"
    )


def test_build_install_command_omits_global_for_project_install() -> None:
    command = build_install_command(
        "https://github.com/org/agent-skills",
        "release-notes",
        agent="claude-code",
        is_global=False,
    )

    assert command == (
        "npx skills add https://github.com/org/agent-skills --skill release-notes -a claude-code -y"
    )


def test_build_install_command_generates_hermes_command() -> None:
    command = build_install_command(
        "https://github.com/vercel-labs/skills",
        "find-skills",
        agent="hermes",
        is_global=True,
        branch="main",
        skill_path="skills/find-skills",
    )

    assert command == (
        "hermes skills install "
        "https://raw.githubusercontent.com/vercel-labs/skills/main/skills/find-skills/SKILL.md"
    )


def test_build_raw_skill_md_url_supports_gitlab() -> None:
    assert (
        build_raw_skill_md_url(
            "https://gitlab.com/org/group/agent-skills.git",
            "main",
            "skills/pr-review",
        )
        == "https://gitlab.com/org/group/agent-skills/-/raw/main/skills/pr-review/SKILL.md"
    )


def test_build_hermes_command_rejects_non_raw_url_capable_repo() -> None:
    with pytest.raises(ValidationFailure):
        build_install_command(
            "git@github.com:org/agent-skills.git",
            "pr-review",
            agent="hermes",
            branch="main",
            skill_path="skills/pr-review",
        )


def test_validate_install_command_compatibility_accepts_skills_cli_command() -> None:
    compatibility = validate_install_command_compatibility(
        "npx skills add https://github.com/org/repo --skill pr-review -g -a codex -y"
    )

    assert compatibility.ok is True
    assert compatibility.command_kind == "skills-cli"


def test_validate_install_command_compatibility_accepts_short_skills_option() -> None:
    compatibility = validate_install_command_compatibility(
        "npx skills add https://github.com/org/repo -s pr-review --global --yes"
    )

    assert compatibility.ok is True
    assert compatibility.command_kind == "skills-cli"


def test_validate_install_command_compatibility_rejects_missing_skill_value() -> None:
    compatibility = validate_install_command_compatibility(
        "npx skills add https://github.com/org/repo --skill -g -a codex -y"
    )

    assert compatibility.ok is False


def test_validate_install_command_compatibility_accepts_hermes_command() -> None:
    compatibility = validate_install_command_compatibility(
        "hermes skills install https://example.com/SKILL.md"
    )

    assert compatibility.ok is True
    assert compatibility.command_kind == "hermes"

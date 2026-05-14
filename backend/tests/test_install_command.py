from app.services.install_command import build_install_command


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

import shlex


def build_install_command(
    repo_url: str,
    skill_name: str,
    agent: str | None = "codex",
    is_global: bool = True,
) -> str:
    command = ["npx", "skills", "add", repo_url, "--skill", skill_name]
    if is_global:
        command.append("-g")
    if agent:
        command.extend(["-a", agent])
    command.append("-y")
    return " ".join(shlex.quote(part) for part in command)

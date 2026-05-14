function shellQuote(part: string): string {
  if (/^[A-Za-z0-9_/:@%+=.,-]+$/.test(part)) {
    return part;
  }
  return `'${part.replace(/'/g, "'\"'\"'")}'`;
}

export function buildInstallCommand(
  repoUrl: string,
  skillName: string,
  agent: string,
  isGlobal: boolean,
  branch = "main",
  skillPath = ".",
): string {
  if (agent === "hermes") {
    return buildHermesInstallCommand(repoUrl, branch, skillPath);
  }
  const command = ["npx", "skills", "add", repoUrl, "--skill", skillName];
  if (isGlobal) {
    command.push("-g");
  }
  if (agent.trim()) {
    command.push("-a", agent.trim());
  }
  command.push("-y");
  return command.map(shellQuote).join(" ");
}

export function buildHermesInstallCommand(
  repoUrl: string,
  branch: string,
  skillPath: string,
): string {
  const skillMdUrl = buildRawSkillMdUrl(repoUrl, branch, skillPath);
  return ["hermes", "skills", "install", skillMdUrl].map(shellQuote).join(" ");
}

function buildRawSkillMdUrl(repoUrl: string, branch: string, skillPath: string): string {
  let url: URL;
  try {
    url = new URL(repoUrl);
  } catch {
    return repoUrl;
  }
  const pathParts = url.pathname.replace(/\.git$/, "").split("/").filter(Boolean);
  const normalizedPath = skillPath === "." ? "" : skillPath.replace(/^\/|\/$/g, "");
  const suffix = normalizedPath ? `${normalizedPath}/SKILL.md` : "SKILL.md";

  if (url.hostname === "github.com" && pathParts.length >= 2) {
    const [owner, repo] = pathParts;
    return `https://raw.githubusercontent.com/${owner}/${repo}/${branch}/${suffix}`;
  }
  if (url.hostname === "gitlab.com" && pathParts.length >= 2) {
    return `https://gitlab.com/${pathParts.join("/")}/-/raw/${branch}/${suffix}`;
  }
  return `${repoUrl.replace(/\/$/, "")}/${suffix}`;
}

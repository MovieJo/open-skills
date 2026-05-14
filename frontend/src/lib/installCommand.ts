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
): string {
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


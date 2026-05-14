import { copySkill } from "./api";
import type { SkillListItem } from "./types";

export async function copyDefaultInstallCommand(skill: SkillListItem): Promise<void> {
  const response = await copySkill(skill.id, { agent: "codex", is_global: true });
  await navigator.clipboard?.writeText(response.command);
}


import type { SkillListItem } from "../../lib/types";
import { EmptyState } from "../ui/EmptyState";
import { SkillCard } from "./SkillCard";

type SkillListProps = {
  skills: SkillListItem[];
  onCopy: (skill: SkillListItem) => Promise<void>;
};

export function SkillList({ skills, onCopy }: SkillListProps) {
  if (skills.length === 0) {
    return <EmptyState title="No skills found" detail="Register a repository or adjust the filters." />;
  }

  return (
    <div className="grid-fill">
      {skills.map((skill) => (
        <SkillCard key={skill.id} skill={skill} onCopy={onCopy} />
      ))}
    </div>
  );
}


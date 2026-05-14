import { Copy, ExternalLink } from "lucide-react";
import { useState } from "react";

import type { SkillListItem } from "../../lib/types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";

type SkillCardProps = {
  skill: SkillListItem;
  onCopy: (skill: SkillListItem) => Promise<void>;
};

export function SkillCard({ skill, onCopy }: SkillCardProps) {
  const [copying, setCopying] = useState(false);

  async function handleCopy() {
    setCopying(true);
    try {
      await onCopy(skill);
    } finally {
      setCopying(false);
    }
  }

  return (
    <Card className="flex min-h-[220px] flex-col p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <a className="text-lg font-semibold text-foreground hover:text-primary" href={`/skills/${skill.id}`}>
            {skill.name}
          </a>
          <div className="mt-1 text-sm text-muted-foreground">
            {skill.repo_display_name || skill.repo_url}
          </div>
        </div>
        {skill.is_internal ? <Badge>internal</Badge> : null}
      </div>
      <p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{skill.description}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {skill.category ? <Badge variant="secondary">{skill.category}</Badge> : null}
        {skill.tags.map((tag) => (
          <Badge key={tag} variant="secondary">
            {tag}
          </Badge>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t pt-3">
        <span className="text-sm text-muted-foreground">{skill.copy_count} copies</span>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <a href={`/skills/${skill.id}`}>
              <ExternalLink aria-hidden="true" />
              Detail
            </a>
          </Button>
          <Button type="button" onClick={handleCopy} disabled={copying}>
            <Copy aria-hidden="true" />
            Copy
          </Button>
        </div>
      </div>
    </Card>
  );
}

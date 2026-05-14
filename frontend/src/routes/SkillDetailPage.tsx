import { ExternalLink, GitBranch } from "lucide-react";
import { useEffect, useState } from "react";

import { InstallCommandBox } from "../components/skills/InstallCommandBox";
import { SkillMarkdownPreview } from "../components/skills/SkillMarkdownPreview";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { StatusMessage } from "../components/ui/StatusMessage";
import { copySkill, getSkill } from "../lib/api";
import type { SkillDetail } from "../lib/types";

type SkillDetailPageProps = {
  skillId: string;
};

export function SkillDetailPage({ skillId }: SkillDetailPageProps) {
  const [skill, setSkill] = useState<SkillDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setSkill(await getSkill(skillId));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load skill.");
      }
    }
    void load();
  }, [skillId]);

  if (error) {
    return (
      <div className="page">
        <StatusMessage tone="error">{error}</StatusMessage>
      </div>
    );
  }

  if (!skill) {
    return <div className="page text-muted-foreground">Loading...</div>;
  }

  const sourceIsLink = skill.repo.repo_url.startsWith("http://") || skill.repo.repo_url.startsWith("https://");

  return (
    <div className="page">
      <div className="grid gap-5">
        <section className="grid gap-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-foreground">{skill.name}</h1>
                {skill.is_internal ? <Badge>internal</Badge> : null}
                <Badge variant="secondary">{skill.status}</Badge>
              </div>
              <p className="mt-2 max-w-3xl text-muted-foreground">{skill.description}</p>
            </div>
            <Button asChild variant="outline">
              <a href="/skills">Back to skills</a>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {skill.category ? <Badge variant="secondary">{skill.category}</Badge> : null}
            {skill.tags.map((tag) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        </section>

        <div className="grid gap-5 lg:grid-cols-[1fr_380px]">
          <div className="grid gap-5">
            <InstallCommandBox
              repoUrl={skill.repo.repo_url}
              repoBranch={skill.repo.branch}
              skillPath={skill.skill_path}
              skillName={skill.name}
              copyCount={skill.copy_count}
              onCopy={(payload) => copySkill(skill.id, payload)}
            />
            <section>
              <h2 className="section-title">SKILL.md Preview</h2>
              <div className="mt-3">
                <SkillMarkdownPreview content={skill.skill_md_preview} />
              </div>
            </section>
            {skill.readme_preview ? (
              <Card className="p-4">
                <h2 className="section-title">README Preview</h2>
                <pre className="code-block mt-3">{skill.readme_preview}</pre>
              </Card>
            ) : null}
          </div>

          <Card className="h-fit p-4">
            <h2 className="section-title">Repository</h2>
            <dl className="mt-4 grid gap-3 text-sm">
              <div>
                <dt className="font-medium text-muted-foreground">Source</dt>
                <dd className="mt-1 break-words text-foreground">
                  {sourceIsLink ? (
                    <a className="inline-flex items-center gap-1 text-primary" href={skill.repo.repo_url}>
                      {skill.repo.repo_url}
                      <ExternalLink size={14} aria-hidden="true" />
                    </a>
                  ) : (
                    skill.repo.repo_url
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Branch</dt>
                <dd className="mt-1 flex items-center gap-2 text-foreground">
                  <GitBranch size={15} aria-hidden="true" />
                  {skill.repo.branch}
                </dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Skill path</dt>
                <dd className="mt-1 text-foreground">{skill.skill_path}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Last commit</dt>
                <dd className="mt-1 break-all text-foreground">{skill.last_commit_sha || "-"}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted-foreground">Last verified</dt>
                <dd className="mt-1 text-foreground">
                  {skill.last_checked_at ? new Date(skill.last_checked_at).toLocaleString() : "-"}
                </dd>
              </div>
            </dl>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { RefreshCw, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { SkillList } from "../components/skills/SkillList";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { StatusMessage } from "../components/ui/StatusMessage";
import { deleteRepo, getCurrentUser, getRepo, listSkills, refreshRepo } from "../lib/api";
import { copyDefaultInstallCommand } from "../lib/copy";
import type { CurrentUser, Repo, SkillListItem } from "../lib/types";

type RepoDetailPageProps = {
  repoId: string;
};

export function RepoDetailPage({ repoId }: RepoDetailPageProps) {
  const [repo, setRepo] = useState<Repo | null>(null);
  const [skills, setSkills] = useState<SkillListItem[]>([]);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    const [repoData, skillData] = await Promise.all([
      getRepo(repoId),
      listSkills({ repo_id: repoId, status: "all" }),
    ]);
    setRepo(repoData);
    setSkills(skillData);
  }

  useEffect(() => {
    void Promise.all([load(), getCurrentUser().then(setUser)]).catch((err) =>
      setError(err instanceof Error ? err.message : "Failed to load repo."),
    );
  }, [repoId]);

  async function handleRefresh() {
    setError(null);
    setMessage(null);
    try {
      await refreshRepo(repoId);
      await load();
      setMessage("Repository refreshed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refresh failed.");
      await load().catch(() => undefined);
    }
  }

  async function handleDelete() {
    if (!repo || !window.confirm(`Delete ${repo.display_name || repo.repo_url}?`)) {
      return;
    }
    await deleteRepo(repo.id);
    window.location.href = "/repos";
  }

  if (error && !repo) {
    return (
      <div className="page">
        <StatusMessage tone="error">{error}</StatusMessage>
      </div>
    );
  }

  if (!repo) {
    return <div className="page text-muted-foreground">Loading...</div>;
  }

  return (
    <div className="page">
      <div className="grid gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">{repo.display_name || repo.repo_url}</h1>
            <p className="mt-1 break-all text-muted-foreground">{repo.repo_url}</p>
          </div>
          {user?.is_admin ? (
            <div className="flex gap-2">
              <Button variant="outline" type="button" onClick={handleRefresh}>
                <RefreshCw aria-hidden="true" />
                Refresh
              </Button>
              <Button variant="destructive" type="button" onClick={handleDelete}>
                <Trash2 aria-hidden="true" />
                Delete
              </Button>
            </div>
          ) : null}
        </div>
        {user && !user.is_admin ? (
          <StatusMessage tone="info">Repository management requires the admin group.</StatusMessage>
        ) : null}
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        {message ? <StatusMessage tone="success">{message}</StatusMessage> : null}
        <Card className="grid gap-4 p-4 md:grid-cols-4">
          <div>
            <div className="text-sm font-medium text-muted-foreground">Branch</div>
            <div className="mt-1 text-foreground">{repo.branch}</div>
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">Status</div>
            <div className="mt-1">
              <Badge variant="secondary">{repo.status}</Badge>
            </div>
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">Last commit</div>
            <div className="mt-1 break-all text-foreground">{repo.last_commit_sha || "-"}</div>
          </div>
          <div>
            <div className="text-sm font-medium text-muted-foreground">Last checked</div>
            <div className="mt-1 text-foreground">
              {repo.last_checked_at ? new Date(repo.last_checked_at).toLocaleString() : "-"}
            </div>
          </div>
        </Card>
        <section className="grid gap-3">
          <h2 className="section-title">Detected Skills</h2>
          <SkillList skills={skills} onCopy={copyDefaultInstallCommand} />
        </section>
      </div>
    </div>
  );
}

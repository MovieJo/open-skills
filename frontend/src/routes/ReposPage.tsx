import { useEffect, useState } from "react";

import { RepoTable } from "../components/repos/RepoTable";
import { Button } from "../components/ui/button";
import { StatusMessage } from "../components/ui/StatusMessage";
import { deleteRepo, getCurrentUser, listRepos, refreshRepo } from "../lib/api";
import type { CurrentUser, RepoListItem } from "../lib/types";

export function ReposPage() {
  const [repos, setRepos] = useState<RepoListItem[]>([]);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function load() {
    setRepos(await listRepos());
  }

  useEffect(() => {
    void Promise.all([load(), getCurrentUser().then(setUser)]).catch((err) =>
      setError(err instanceof Error ? err.message : "Failed to load repos."),
    );
  }, []);

  async function handleRefresh(repo: RepoListItem) {
    setError(null);
    setMessage(null);
    try {
      await refreshRepo(repo.id);
      await load();
      setMessage("Repository refreshed.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Refresh failed.");
      await load().catch(() => undefined);
    }
  }

  async function handleDelete(repo: RepoListItem) {
    if (!window.confirm(`Delete ${repo.display_name || repo.repo_url}?`)) {
      return;
    }
    setError(null);
    setMessage(null);
    try {
      await deleteRepo(repo.id);
      await load();
      setMessage("Repository deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Delete failed.");
    }
  }

  return (
    <div className="page">
      <div className="grid gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Repositories</h1>
            <p className="mt-1 text-muted-foreground">Registered Git sources and validation status.</p>
          </div>
          {user?.is_admin ? (
            <Button asChild>
              <a href="/repos/new">Add repository</a>
            </Button>
          ) : null}
        </div>
        {user && !user.is_admin ? (
          <StatusMessage tone="info">Repository management requires the admin group.</StatusMessage>
        ) : null}
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        {message ? <StatusMessage tone="success">{message}</StatusMessage> : null}
        <RepoTable
          repos={repos}
          canManage={user?.is_admin ?? false}
          onRefresh={handleRefresh}
          onDelete={handleDelete}
        />
      </div>
    </div>
  );
}

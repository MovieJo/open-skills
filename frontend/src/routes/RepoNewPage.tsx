import { useEffect, useState } from "react";

import { RepoForm } from "../components/repos/RepoForm";
import { StatusMessage } from "../components/ui/StatusMessage";
import { createRepo, getCurrentUser, validateRepo } from "../lib/api";
import type { CurrentUser, RepoCreate } from "../lib/types";

export function RepoNewPage() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getCurrentUser()
      .then(setUser)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load permissions."));
  }, []);

  async function handleSubmit(payload: RepoCreate) {
    const repo = await createRepo(payload);
    window.location.href = `/repos/${repo.id}`;
  }

  if (error) {
    return (
      <div className="page">
        <StatusMessage tone="error">{error}</StatusMessage>
      </div>
    );
  }

  if (!user) {
    return <div className="page text-muted-foreground">Loading...</div>;
  }

  if (!user.is_admin) {
    return (
      <div className="page">
        <StatusMessage tone="error">Repository registration requires the admin group.</StatusMessage>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="grid gap-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Add Repository</h1>
          <p className="mt-1 text-muted-foreground">
            Validate a Git repository and register discovered skills.
          </p>
        </div>
        <RepoForm onValidate={validateRepo} onSubmit={handleSubmit} />
      </div>
    </div>
  );
}

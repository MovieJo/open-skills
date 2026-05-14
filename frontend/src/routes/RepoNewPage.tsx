import { RepoForm } from "../components/repos/RepoForm";
import { createRepo, validateRepo } from "../lib/api";
import type { RepoCreate } from "../lib/types";

export function RepoNewPage() {
  async function handleSubmit(payload: RepoCreate) {
    const repo = await createRepo(payload);
    window.location.href = `/repos/${repo.id}`;
  }

  return (
    <div className="page">
      <div className="grid gap-5">
        <div>
          <h1 className="text-2xl font-bold text-slate-950">Add Repository</h1>
          <p className="mt-1 text-slate-600">Validate a Git repository and register discovered skills.</p>
        </div>
        <RepoForm onValidate={validateRepo} onSubmit={handleSubmit} />
      </div>
    </div>
  );
}


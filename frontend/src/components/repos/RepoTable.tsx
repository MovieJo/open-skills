import { RefreshCw, Trash2 } from "lucide-react";

import type { RepoListItem } from "../../lib/types";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { EmptyState } from "../ui/EmptyState";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../ui/table";

type RepoTableProps = {
  repos: RepoListItem[];
  canManage: boolean;
  onRefresh: (repo: RepoListItem) => Promise<void>;
  onDelete: (repo: RepoListItem) => Promise<void>;
};

export function RepoTable({ repos, canManage, onRefresh, onDelete }: RepoTableProps) {
  if (repos.length === 0) {
    return <EmptyState title="No repositories" detail="Add a repository to discover skills." />;
  }

  return (
    <Card>
      <Table className="min-w-[760px]">
        <TableHeader>
          <TableRow>
            <TableHead>Repository</TableHead>
            <TableHead>Branch</TableHead>
            <TableHead>Skills</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Last checked</TableHead>
            {canManage ? <TableHead>Actions</TableHead> : null}
          </TableRow>
        </TableHeader>
        <TableBody>
          {repos.map((repo) => (
            <TableRow key={repo.id}>
              <TableCell>
                <a className="font-medium text-foreground hover:text-primary" href={`/repos/${repo.id}`}>
                  {repo.display_name || repo.repo_url}
                </a>
                {repo.last_error ? (
                  <div className="mt-1 max-w-[360px] text-xs text-destructive">{repo.last_error}</div>
                ) : null}
              </TableCell>
              <TableCell>{repo.branch}</TableCell>
              <TableCell>{repo.skill_count}</TableCell>
              <TableCell>
                <Badge variant="secondary">{repo.status}</Badge>
              </TableCell>
              <TableCell className="text-muted-foreground">
                {repo.last_checked_at ? new Date(repo.last_checked_at).toLocaleString() : "-"}
              </TableCell>
              {canManage ? (
                <TableCell>
                  <div className="flex gap-2">
                    <Button
                      aria-label="Refresh repository"
                      variant="outline"
                      size="icon"
                      title="Refresh repository"
                      type="button"
                      onClick={() => onRefresh(repo)}
                    >
                      <RefreshCw aria-hidden="true" />
                    </Button>
                    <Button
                      aria-label="Delete repository"
                      variant="destructive"
                      size="icon"
                      title="Delete repository"
                      type="button"
                      onClick={() => onDelete(repo)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </TableCell>
              ) : null}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </Card>
  );
}

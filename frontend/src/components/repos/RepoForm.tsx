import { CheckCircle, Save } from "lucide-react";
import { type FormEvent, useState } from "react";

import type { RepoCreate, ValidationResult as ValidationResultType } from "../../lib/types";
import { Button } from "../ui/button";
import { Card } from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { StatusMessage } from "../ui/StatusMessage";
import { ValidationResult } from "./ValidationResult";

type RepoFormProps = {
  onValidate: (payload: Pick<RepoCreate, "repo_url" | "branch" | "skill_path">) => Promise<ValidationResultType>;
  onSubmit: (payload: RepoCreate) => Promise<void>;
};

export function RepoForm({ onValidate, onSubmit }: RepoFormProps) {
  const [repoUrl, setRepoUrl] = useState("");
  const [branch, setBranch] = useState("main");
  const [skillPath, setSkillPath] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [validation, setValidation] = useState<ValidationResultType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const payload: RepoCreate = {
    repo_url: repoUrl,
    branch,
    skill_path: skillPath.trim() || null,
    display_name: displayName.trim() || null,
    tags: tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean),
    category: category.trim() || null,
  };

  async function handleValidate() {
    setPending(true);
    setError(null);
    try {
      const result = await onValidate({
        repo_url: payload.repo_url,
        branch: payload.branch,
        skill_path: payload.skill_path,
      });
      setValidation(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Validation failed.");
    } finally {
      setPending(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Repository registration failed.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="grid gap-5" onSubmit={handleSubmit}>
      {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
      <Card className="grid gap-4 p-4">
        <div className="grid gap-2">
          <Label htmlFor="repo-url">Repository URL</Label>
          <Input
            id="repo-url"
            value={repoUrl}
            onChange={(event) => setRepoUrl(event.target.value)}
            placeholder="https://github.com/org/agent-skills"
            required
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="branch">Branch</Label>
            <Input
              id="branch"
              value={branch}
              onChange={(event) => setBranch(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="skill-path">Specific skill path</Label>
            <Input
              id="skill-path"
              value={skillPath}
              onChange={(event) => setSkillPath(event.target.value)}
              placeholder="skills/pr-review"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div className="grid gap-2">
            <Label htmlFor="display-name">Display name</Label>
            <Input
              id="display-name"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="category">Category</Label>
            <Input
              id="category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="tags">Tags</Label>
            <Input
              id="tags"
              value={tags}
              onChange={(event) => setTags(event.target.value)}
              placeholder="review, platform"
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" type="button" onClick={handleValidate} disabled={pending}>
            <CheckCircle aria-hidden="true" />
            Validate
          </Button>
          <Button type="submit" disabled={pending}>
            <Save aria-hidden="true" />
            Register
          </Button>
        </div>
      </Card>
      <ValidationResult result={validation} />
    </form>
  );
}

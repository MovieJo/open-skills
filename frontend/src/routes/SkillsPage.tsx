import { Search } from "lucide-react";
import { type FormEvent, useEffect, useMemo, useState } from "react";

import { SkillList } from "../components/skills/SkillList";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { SelectNative } from "../components/ui/select";
import { StatusMessage } from "../components/ui/StatusMessage";
import { listSkills } from "../lib/api";
import { copyDefaultInstallCommand } from "../lib/copy";
import type { SkillListItem } from "../lib/types";

export function SkillsPage() {
  const initialQuery = useMemo(() => new URLSearchParams(window.location.search).get("q") || "", []);
  const [skills, setSkills] = useState<SkillListItem[]>([]);
  const [query, setQuery] = useState(initialQuery);
  const [submittedQuery, setSubmittedQuery] = useState(initialQuery);
  const [tag, setTag] = useState("");
  const [category, setCategory] = useState("");
  const [sort, setSort] = useState("recently_added");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setError(null);
        setSkills(await listSkills({ q: submittedQuery, tag, category, sort }));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load skills.");
      }
    }
    void load();
  }, [category, sort, submittedQuery, tag]);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmittedQuery(query.trim());
  }

  return (
    <div className="page">
      <div className="grid gap-5">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Skills</h1>
          <p className="mt-1 text-muted-foreground">
            Search registered skill metadata and copy install commands.
          </p>
        </div>
        <Card className="p-4">
          <form className="grid gap-3 md:grid-cols-[2fr_1fr_1fr_180px]" onSubmit={handleSearch}>
            <div className="grid gap-2">
              <Label htmlFor="skill-search">Search</Label>
              <Input id="skill-search" value={query} onChange={(event) => setQuery(event.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="skill-tag">Tag</Label>
              <Input id="skill-tag" value={tag} onChange={(event) => setTag(event.target.value)} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="skill-category">Category</Label>
              <Input
                id="skill-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="skill-sort">Sort</Label>
              <SelectNative id="skill-sort" value={sort} onChange={(event) => setSort(event.target.value)}>
                <option value="recently_added">Recently added</option>
                <option value="recently_verified">Recently verified</option>
                <option value="name">Name</option>
                <option value="copy_count">Copy count</option>
              </SelectNative>
            </div>
            <div className="md:col-span-4">
              <Button type="submit">
                <Search aria-hidden="true" />
                Search
              </Button>
            </div>
          </form>
        </Card>
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <SkillList skills={skills} onCopy={copyDefaultInstallCommand} />
      </div>
    </div>
  );
}

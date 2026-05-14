import { Search } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";

import { SkillList } from "../components/skills/SkillList";
import { Button } from "../components/ui/button";
import { Card } from "../components/ui/card";
import { Input } from "../components/ui/input";
import { StatusMessage } from "../components/ui/StatusMessage";
import { listSkills } from "../lib/api";
import { copyDefaultInstallCommand } from "../lib/copy";
import type { SkillListItem } from "../lib/types";

export function HomePage() {
  const [recent, setRecent] = useState<SkillListItem[]>([]);
  const [popular, setPopular] = useState<SkillListItem[]>([]);
  const [query, setQuery] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [recentSkills, popularSkills] = await Promise.all([
          listSkills({ sort: "recently_added" }),
          listSkills({ sort: "copy_count" }),
        ]);
        setRecent(recentSkills.slice(0, 6));
        setPopular(popularSkills.slice(0, 3));
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load skills.");
      }
    }
    void load();
  }, []);

  function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    window.location.href = query.trim() ? `/skills?q=${encodeURIComponent(query.trim())}` : "/skills";
  }

  return (
    <div className="page">
      <div className="grid gap-6">
        <section className="grid gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-normal text-foreground">Agent Skills Catalog</h1>
            <p className="mt-2 max-w-3xl text-muted-foreground">
              Register Git repositories, validate SKILL.md metadata, and copy vanilla skills CLI
              install commands.
            </p>
          </div>
          <Card className="p-4">
            <form className="flex flex-col gap-3 sm:flex-row" onSubmit={handleSearch}>
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search skills, tags, categories, or repositories"
              />
              <Button className="shrink-0" type="submit">
                <Search aria-hidden="true" />
                Search
              </Button>
            </form>
          </Card>
        </section>
        {error ? <StatusMessage tone="error">{error}</StatusMessage> : null}
        <section className="grid gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="section-title">Recently Added</h2>
            <Button asChild variant="outline">
              <a href="/repos/new">Add repository</a>
            </Button>
          </div>
          <SkillList skills={recent} onCopy={copyDefaultInstallCommand} />
        </section>
        <section className="grid gap-3">
          <h2 className="section-title">Popular Copied Skills</h2>
          <SkillList skills={popular} onCopy={copyDefaultInstallCommand} />
        </section>
      </div>
    </div>
  );
}

import { Copy, Search, Star, Users } from "lucide-react";
import { useEffect, useState } from "react";

import { Badge } from "../components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { StatusMessage } from "../components/ui/StatusMessage";
import { getDashboardStats } from "../lib/api";
import type { DashboardStats } from "../lib/types";

const metricIcons = {
  visitors: Users,
  views: Star,
  searches: Search,
  downloads: Copy,
};

export function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void getDashboardStats()
      .then(setStats)
      .catch((err) => setError(err instanceof Error ? err.message : "Failed to load dashboard."));
  }, []);

  if (error) {
    return (
      <div className="page">
        <StatusMessage tone="error">{error}</StatusMessage>
      </div>
    );
  }

  if (!stats) {
    return <div className="page text-muted-foreground">Loading...</div>;
  }

  const metrics = [
    { label: "Visitors", value: stats.visitor_count, icon: metricIcons.visitors },
    { label: "Page views", value: stats.page_view_count, icon: metricIcons.views },
    { label: "Skill searches", value: stats.skill_search_count, icon: metricIcons.searches },
    { label: "Downloads", value: stats.download_count, icon: metricIcons.downloads },
  ];

  return (
    <div className="page">
      <div className="grid gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-normal text-foreground">Dashboard</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Catalog activity, install command usage, and popular skills.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.label}>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
                  <Icon className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold">{metric.value.toLocaleString()}</div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Popular Skills</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {stats.popular_skills.length === 0 ? (
              <div className="text-sm text-muted-foreground">No install command copies recorded yet.</div>
            ) : (
              stats.popular_skills.map((skill) => (
                <a
                  key={skill.id}
                  className="rounded-md border p-4 transition-colors hover:bg-muted/50"
                  href={`/skills/${skill.id}`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-medium text-foreground">{skill.name}</div>
                    <Badge variant="secondary">{skill.copy_count} downloads</Badge>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {skill.repo_display_name || skill.repo_url}
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{skill.description}</p>
                </a>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

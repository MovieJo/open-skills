import { useEffect, useState } from "react";

import { AppLayout } from "./components/layout/AppLayout";
import { HomePage } from "./routes/HomePage";
import { RepoDetailPage } from "./routes/RepoDetailPage";
import { RepoNewPage } from "./routes/RepoNewPage";
import { ReposPage } from "./routes/ReposPage";
import { DashboardPage } from "./routes/DashboardPage";
import { SkillDetailPage } from "./routes/SkillDetailPage";
import { SkillsPage } from "./routes/SkillsPage";
import { usePageView } from "./hooks/usePageView";

function currentPath() {
  return window.location.pathname;
}

export default function App() {
  const [path, setPath] = useState(currentPath());
  usePageView(path);

  useEffect(() => {
    const handlePopState = () => setPath(currentPath());
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  let page = <HomePage />;
  if (path === "/skills") {
    page = <SkillsPage />;
  } else if (path === "/dashboard") {
    page = <DashboardPage />;
  } else if (path.startsWith("/skills/")) {
    page = <SkillDetailPage skillId={path.split("/")[2]} />;
  } else if (path === "/repos") {
    page = <ReposPage />;
  } else if (path === "/repos/new") {
    page = <RepoNewPage />;
  } else if (path.startsWith("/repos/")) {
    page = <RepoDetailPage repoId={path.split("/")[2]} />;
  }

  return <AppLayout>{page}</AppLayout>;
}

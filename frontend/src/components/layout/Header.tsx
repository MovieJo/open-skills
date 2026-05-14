import { BarChart3, BookOpen, Plus, Search } from "lucide-react";
import { useEffect, useState } from "react";

import { getCurrentUser } from "../../lib/api";
import type { CurrentUser } from "../../lib/types";
import { Button } from "../ui/button";

const navItems = [
  { href: "/skills", label: "Skills" },
  { href: "/repos", label: "Repositories" },
];

export function Header() {
  const [user, setUser] = useState<CurrentUser | null>(null);

  useEffect(() => {
    void getCurrentUser()
      .then(setUser)
      .catch(() => setUser(null));
  }, []);

  return (
    <header className="border-b bg-background">
      <div
        className="mx-auto flex flex-wrap items-center justify-between gap-3 py-3"
        style={{ width: "min(1180px, calc(100% - 32px))" }}
      >
        <a href="/" className="flex items-center gap-2 font-bold text-foreground">
          <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <BookOpen size={19} aria-hidden="true" />
          </span>
          <span>open-skills</span>
        </a>
        <nav className="flex items-center gap-1">
          {navItems.map((item) => (
            <a
              key={item.href}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
              href={item.href}
            >
              {item.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {user?.is_admin ? (
            <Button asChild variant="ghost">
              <a href="/dashboard">
                <BarChart3 aria-hidden="true" />
                Dashboard
              </a>
            </Button>
          ) : null}
          <Button asChild variant="outline">
            <a href="/skills">
              <Search aria-hidden="true" />
              Search
            </a>
          </Button>
          {user?.is_admin ? (
            <Button asChild>
              <a href="/repos/new">
                <Plus aria-hidden="true" />
                Add repo
              </a>
            </Button>
          ) : null}
        </div>
      </div>
    </header>
  );
}

import type { ReactNode } from "react";

import { Header } from "./Header";

type AppLayoutProps = {
  children: ReactNode;
};

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="app-shell">
      <Header />
      <main>{children}</main>
    </div>
  );
}


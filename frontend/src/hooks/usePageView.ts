import { useEffect } from "react";

import { trackPageView } from "../lib/api";

const VISITOR_ID_KEY = "open-skills.visitor-id";

function getVisitorId(): string {
  const existing = window.localStorage.getItem(VISITOR_ID_KEY);
  if (existing) {
    return existing;
  }
  const next = window.crypto.randomUUID();
  window.localStorage.setItem(VISITOR_ID_KEY, next);
  return next;
}

export function usePageView(path: string) {
  useEffect(() => {
    const visitorId = getVisitorId();
    void trackPageView({ visitor_id: visitorId, path }).catch(() => undefined);
  }, [path]);
}

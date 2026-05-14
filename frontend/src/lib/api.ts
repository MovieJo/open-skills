import type {
  CurrentUser,
  DashboardStats,
  Repo,
  RepoCreate,
  RepoListItem,
  SkillCopyResponse,
  SkillDetail,
  SkillListItem,
  ValidationResult,
} from "./types";

const DEFAULT_API_BASE_URL =
  window.location.hostname === "127.0.0.1"
    ? "http://127.0.0.1:8000/api"
    : "http://localhost:8000/api";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE_URL;
const API_TIMEOUT_MS = Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 30000);

type QueryValue = string | number | boolean | null | undefined;

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), API_TIMEOUT_MS);
  const abortFromCaller = () => controller.abort();
  init?.signal?.addEventListener("abort", abortFromCaller, { once: true });

  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      headers: {
        "Content-Type": "application/json",
        ...init?.headers,
      },
      ...init,
      signal: controller.signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") {
      throw new Error("Request timed out.");
    }
    throw err;
  } finally {
    window.clearTimeout(timeoutId);
    init?.signal?.removeEventListener("abort", abortFromCaller);
  }

  if (!response.ok) {
    let message = `Request failed with ${response.status}`;
    try {
      const body = (await response.json()) as { detail?: string };
      if (body.detail) {
        message = body.detail;
      }
    } catch {
      // Keep the generic message.
    }
    throw new Error(message);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}

function queryString(params: Record<string, QueryValue>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  }
  const value = search.toString();
  return value ? `?${value}` : "";
}

export function listSkills(params: Record<string, QueryValue> = {}): Promise<SkillListItem[]> {
  return request(`/skills${queryString(params)}`);
}

export function getCurrentUser(): Promise<CurrentUser> {
  return request("/auth/me");
}

export function getDashboardStats(): Promise<DashboardStats> {
  return request("/dashboard");
}

export function trackPageView(payload: { visitor_id: string; path: string }): Promise<void> {
  return request("/analytics/page-view", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getSkill(id: string): Promise<SkillDetail> {
  return request(`/skills/${id}`);
}

export function copySkill(
  id: string,
  payload: { agent: string; is_global: boolean },
): Promise<SkillCopyResponse> {
  return request(`/skills/${id}/copy`, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function listRepos(): Promise<RepoListItem[]> {
  return request("/repos");
}

export function getRepo(id: string): Promise<Repo> {
  return request(`/repos/${id}`);
}

export function createRepo(payload: RepoCreate): Promise<Repo> {
  return request("/repos", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function validateRepo(payload: {
  repo_url: string;
  branch: string;
  skill_path?: string | null;
}): Promise<ValidationResult> {
  return request("/validate-repo", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function refreshRepo(id: string): Promise<Repo> {
  return request(`/repos/${id}/refresh`, { method: "POST" });
}

export function deleteRepo(id: string): Promise<void> {
  return request(`/repos/${id}`, { method: "DELETE" });
}

export type Repo = {
  id: string;
  repo_url: string;
  branch: string;
  skill_path: string | null;
  display_name: string | null;
  description: string | null;
  owner_label: string | null;
  status: string;
  last_checked_at: string | null;
  last_commit_sha: string | null;
  last_error: string | null;
  created_at: string;
  updated_at: string;
};

export type RepoListItem = Repo & {
  skill_count: number;
};

export type Skill = {
  id: string;
  repo_id: string;
  name: string;
  description: string;
  skill_path: string;
  readme_preview: string | null;
  skill_md_preview: string | null;
  category: string | null;
  tags: string[];
  is_internal: boolean;
  status: string;
  last_checked_at: string | null;
  last_commit_sha: string | null;
  last_error: string | null;
  copy_count: number;
  created_at: string;
  updated_at: string;
};

export type SkillListItem = Omit<Skill, "readme_preview" | "skill_md_preview"> & {
  repo_display_name: string | null;
  repo_url: string;
  repo_branch: string;
};

export type SkillDetail = Skill & {
  repo: Repo;
};

export type RepoCreate = {
  repo_url: string;
  branch: string;
  skill_path?: string | null;
  display_name?: string | null;
  description?: string | null;
  owner_label?: string | null;
  tags: string[];
  category?: string | null;
};

export type ValidationResult = {
  ok: boolean;
  commit_sha: string | null;
  skills: Array<{
    name: string;
    description: string;
    skill_path: string;
    is_internal: boolean;
  }>;
  error: string | null;
};

export type SkillCopyResponse = {
  command: string;
  copy_count: number;
  command_kind: string;
  compatibility_ok: boolean;
  compatibility_message: string;
};

export type CurrentUser = {
  username: string;
  email: string | null;
  groups: string[];
  is_admin: boolean;
};

export type DashboardSkill = {
  id: string;
  name: string;
  description: string;
  repo_display_name: string | null;
  repo_url: string;
  copy_count: number;
};

export type DashboardStats = {
  visitor_count: number;
  page_view_count: number;
  skill_search_count: number;
  download_count: number;
  popular_skills: DashboardSkill[];
};

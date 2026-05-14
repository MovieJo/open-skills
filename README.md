# open-skills

A lightweight self-hosted catalog for registering, validating, and discovering Agent Skills from Git repositories.

open-skills is a catalog, validator, dashboard, and install command generator. It stores only user-registered Git repository metadata, discovered SKILL.md metadata, and minimal usage analytics.

open-skills does not host, proxy, or mirror skill repositories. Installation is performed directly by the vanilla skills CLI or an agent-specific command from the original Git repository.

## Non-goals

- Full user management, API keys, custom RBAC, OpenID provider, or Keycloak
- Object storage, artifact hosting, Git proxy, or Git mirror
- Automatic repo crawling or external registry sync
- Custom skills CLI, forked skills CLI, or CLI patches

## Stack

- PostgreSQL 16
- FastAPI, SQLAlchemy 2.x, Alembic, Pydantic, pytest
- Python 3.13 target runtime
- Vite, React, TypeScript, Tailwind CSS, shadcn/ui source components
- Streamdown for SKILL.md Markdown rendering
- uv for backend dependencies, pnpm for frontend dependencies

## Local Development

Start PostgreSQL:

```bash
docker compose up -d postgres
```

Backend:

```bash
cd backend
cp .env.example .env
uv sync
uv run alembic upgrade head
uv run fastapi dev app/main.py
```

Frontend:

```bash
cd frontend
cp .env.example .env
corepack enable pnpm
pnpm install
pnpm dev
```

Default URLs:

- Backend API: `http://localhost:8000/api`
- Frontend: `http://localhost:5173`

## Environment

Backend defaults:

```env
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/open_skills
APP_NAME=open-skills
APP_ENV=local
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
GIT_CLONE_TIMEOUT_SECONDS=30
GIT_CLONE_MAX_CONCURRENCY=2
GIT_CLONE_QUEUE_TIMEOUT_SECONDS=5
GIT_MAX_SCAN_FILES=5000
GIT_MAX_SKILL_MD_BYTES=524288
GIT_MAX_README_BYTES=262144
API_DEFAULT_LIMIT=50
API_MAX_LIMIT=100
ADMIN_AUTH_ENABLED=true
ADMIN_GROUP_KEY=open-skills-admins
DEFAULT_BRANCH=main
DEFAULT_AGENT=codex
```

Frontend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
VITE_API_TIMEOUT_MS=30000
```

## Commands

Backend checks:

```bash
cd backend
uv run ruff check .
uv run ruff format --check .
uv run ty check
uv run pytest
```

Frontend checks:

```bash
cd frontend
pnpm typecheck
pnpm build
```

## Repository Registration

Open `/repos/new`, enter a repository URL and branch, then validate or register. Supported MVP discovery locations:

- `/SKILL.md`
- `/skills/*/SKILL.md`
- A specific path entered by the user, resolved as `<skill_path>/SKILL.md`

Registration performs a shallow clone with `git clone --depth 1 --branch <branch>`, parses YAML frontmatter, validates `name` and `description`, stores discovered skills, and deletes the temporary clone directory.

## Install Commands

Skill detail pages generate vanilla skills CLI commands:

```bash
npx skills add <repo_url> --skill <skill_name> -g -a codex -y
```

The generated `npx skills add` command is validated against the documented command shape: source argument, `--skill`/`-s`, optional `-g`, `-a <agent>`, and `-y`/`--yes`.

Agent selection supports `codex`, `claude-code`, `cursor`, `opencode`, `universal`, `hermes`, and a custom value. Project-local install removes `-g`.

Hermes uses its own command and receives a direct raw `SKILL.md` URL for public GitHub and GitLab repositories:

```bash
hermes skills install <raw_skill_md_url>
```

## Admin Policy

Mutating repository and skill management endpoints require an admin user. The app assumes oauth2-proxy-style headers:

- `X-Forwarded-User`
- `X-Forwarded-Email`
- `X-Forwarded-Groups`

`ADMIN_GROUP_KEY` identifies administrators. Users whose forwarded groups contain that value can add, update, refresh, and delete repositories, update skills, validate repositories, and access `/dashboard`.

For local development, `APP_ENV=local` falls back to a `local-dev` admin user when forwarded headers are absent.

## Dashboard

The `/dashboard` page is admin-only. It reports unique visitors, page views, skill search count, install command copy count, and popular skills by copy count.

Page views are recorded with a browser-local visitor ID. Skill searches are recorded when a query is submitted.

## Security Notes

- `file://` repository URLs are rejected.
- HTTP/HTTPS URLs pointing to localhost or private IP ranges are rejected.
- SSH URLs are allowed for GitHub Enterprise and internal Git hosts.
- Repository registration, update, refresh, delete, skill update, validation, and dashboard endpoints require admin privileges.
- Git commands use `subprocess.run([...], shell=False)`.
- Clone timeout, scan file count, SKILL.md size, and README preview size limits are enforced.
- Git clone concurrency and API list response limits are enforced.
- API responses include request IDs and basic browser security headers.
- Symlinked files are not read, and resolved paths must stay inside the cloned repository.
- Clone stderr is truncated before it is returned to users.

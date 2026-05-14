import subprocess
import tempfile
from collections.abc import Iterator
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from threading import BoundedSemaphore

from app.core.config import settings
from app.core.errors import ValidationFailure
from app.utils.subprocess import truncate_subprocess_error
from app.utils.url_validation import validate_repo_url

_clone_semaphore = BoundedSemaphore(settings.git_clone_max_concurrency)


@dataclass(frozen=True)
class ClonedRepository:
    path: Path
    commit_sha: str


@contextmanager
def clone_repo(repo_url: str, branch: str) -> Iterator[ClonedRepository]:
    validate_repo_url(repo_url)
    acquired = _clone_semaphore.acquire(timeout=settings.git_clone_queue_timeout_seconds)
    if not acquired:
        raise ValidationFailure("Git clone capacity is temporarily exhausted. Try again later.")
    try:
        with tempfile.TemporaryDirectory(prefix="open-skills-") as temp_dir:
            clone_target = Path(temp_dir) / "repo"
            _run_git(
                [
                    "git",
                    "clone",
                    "--depth",
                    "1",
                    "--branch",
                    branch,
                    repo_url,
                    str(clone_target),
                ],
                timeout=settings.git_clone_timeout_seconds,
            )
            commit_sha = get_commit_sha(clone_target)
            yield ClonedRepository(path=clone_target, commit_sha=commit_sha)
    finally:
        _clone_semaphore.release()


def get_commit_sha(repo_dir: Path) -> str:
    completed = _run_git(
        ["git", "rev-parse", "HEAD"],
        timeout=settings.git_clone_timeout_seconds,
        cwd=repo_dir,
    )
    return completed.stdout.strip()


def _run_git(
    args: list[str],
    *,
    timeout: int,
    cwd: Path | None = None,
) -> subprocess.CompletedProcess[str]:
    try:
        return subprocess.run(
            args,
            check=True,
            timeout=timeout,
            capture_output=True,
            text=True,
            cwd=cwd,
            shell=False,
        )
    except subprocess.TimeoutExpired as exc:
        raise ValidationFailure("Git command timed out.") from exc
    except subprocess.CalledProcessError as exc:
        detail = truncate_subprocess_error(exc.stderr)
        raise ValidationFailure(f"Git command failed: {detail}") from exc

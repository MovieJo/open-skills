from pathlib import Path

import pytest

from app.core.errors import ValidationFailure
from app.services.skill_discovery import discover_skills


def test_discover_skills_finds_root_skill(tmp_path: Path) -> None:
    (tmp_path / "SKILL.md").write_text(
        "---\nname: root-skill\ndescription: Root skill.\n---\n",
        encoding="utf-8",
    )
    (tmp_path / "README.md").write_text("# Root skill\n", encoding="utf-8")

    skills = discover_skills(
        tmp_path,
        max_scan_files=100,
        max_skill_md_bytes=1024,
        max_readme_bytes=1024,
    )

    assert [skill.name for skill in skills] == ["root-skill"]
    assert skills[0].skill_path == "."
    assert skills[0].readme_preview == "# Root skill\n"


def test_discover_skills_finds_skills_directory(tmp_path: Path) -> None:
    skill_dir = tmp_path / "skills" / "pr-review"
    skill_dir.mkdir(parents=True)
    (skill_dir / "SKILL.md").write_text(
        "---\nname: pr-review\ndescription: Review PRs.\n---\n",
        encoding="utf-8",
    )

    skills = discover_skills(
        tmp_path,
        max_scan_files=100,
        max_skill_md_bytes=1024,
        max_readme_bytes=1024,
    )

    assert skills[0].name == "pr-review"
    assert skills[0].skill_path == "skills/pr-review"


def test_discover_skills_supports_specific_path(tmp_path: Path) -> None:
    skill_dir = tmp_path / ".agents" / "skills" / "release-notes"
    skill_dir.mkdir(parents=True)
    (skill_dir / "SKILL.md").write_text(
        "---\nname: release-notes\ndescription: Draft release notes.\n---\n",
        encoding="utf-8",
    )

    skills = discover_skills(
        tmp_path,
        ".agents/skills/release-notes",
        max_scan_files=100,
        max_skill_md_bytes=1024,
        max_readme_bytes=1024,
    )

    assert skills[0].name == "release-notes"
    assert skills[0].skill_path == ".agents/skills/release-notes"


def test_discover_skills_rejects_missing_skill(tmp_path: Path) -> None:
    (tmp_path / "README.md").write_text("No skills here.\n", encoding="utf-8")

    with pytest.raises(ValidationFailure):
        discover_skills(
            tmp_path,
            max_scan_files=100,
            max_skill_md_bytes=1024,
            max_readme_bytes=1024,
        )

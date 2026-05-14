class OpenSkillsError(Exception):
    """Base exception for expected application failures."""


class ValidationFailure(OpenSkillsError):
    """Raised when repository or skill validation fails."""

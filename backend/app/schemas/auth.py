from pydantic import BaseModel


class CurrentUserRead(BaseModel):
    username: str
    email: str | None
    groups: list[str]
    is_admin: bool

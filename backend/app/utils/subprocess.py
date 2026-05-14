MAX_ERROR_CHARS = 500


def truncate_subprocess_error(stderr: str | bytes | None) -> str:
    if stderr is None:
        return "Command failed without stderr."
    text = stderr.decode("utf-8", errors="replace") if isinstance(stderr, bytes) else stderr
    text = " ".join(text.strip().split())
    return text[:MAX_ERROR_CHARS] if text else "Command failed without stderr."

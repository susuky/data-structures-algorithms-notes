from dataclasses import dataclass
import re


def tokens(text):
    return tuple(re.findall(r"\w+", text.casefold(), flags=re.UNICODE))


@dataclass(frozen=True)
class Document:
    tenant: str
    id: str
    version: int
    title: str
    body: str = ""

    def __post_init__(self):
        if (not isinstance(self.tenant, str) or not self.tenant or
                not isinstance(self.id, str) or not self.id or
                isinstance(self.version, bool) or not isinstance(self.version, int) or self.version < 1 or
                not isinstance(self.title, str) or not isinstance(self.body, str)):
            raise ValueError("tenant/id and positive version required")


@dataclass(frozen=True)
class Query:
    tenant: str
    text: str = ""
    limit: int = 20
    after: str = ""

    def __post_init__(self):
        if not isinstance(self.tenant, str) or not self.tenant:
            raise ValueError("tenant required")
        if isinstance(self.limit, bool) or not isinstance(self.limit, int) or not 1 <= self.limit <= 100:
            raise ValueError("limit must be an integer from 1 to 100")
        if not isinstance(self.text, str) or not isinstance(self.after, str):
            raise ValueError("text/after must be strings")

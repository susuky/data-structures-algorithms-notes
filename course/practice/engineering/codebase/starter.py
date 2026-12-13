"""A plausible quick implementation with cache, pagination and isolation bugs."""
from catalog.models import tokens


class Engine:
    def __init__(self, cache_capacity=4):
        self.cache = {}
        self.stats = {"index_builds": 0, "documents_read": 0, "page_rows": 0}

    def search(self, repository, query):
        key = query.text.casefold()
        if key in self.cache:
            return self.cache[key]
        revision, records = repository.snapshot(query.tenant)
        self.stats["index_builds"] += 1
        self.stats["documents_read"] += len(records)
        selected = []
        for doc in records[:query.limit]:
            self.stats["page_rows"] += 1
            if all(word in tokens(doc.title + " " + doc.body) for word in tokens(query.text)):
                selected.append({"id": doc.id, "title": doc.title, "version": doc.version})
        result = {"items": selected, "next_cursor": selected[-1]["id"] if selected else None}
        self.cache[key] = result
        return result

"""Per-tenant revisioned inverted index with a bounded LRU cache."""
from collections import OrderedDict
import threading
from bisect import bisect_right
from catalog.models import tokens


class Engine:
    def __init__(self, cache_capacity=4):
        if cache_capacity < 1:
            raise ValueError("cache_capacity must be positive")
        self._lock = threading.RLock()
        self.capacity = cache_capacity
        self.cache = OrderedDict()
        self.stats = {"index_builds": 0, "documents_read": 0, "page_rows": 0}

    def _index(self, repository, tenant):
        revision, records = repository.snapshot(tenant)
        current = self.cache.get(tenant)
        if current is not None and current[0] == revision:
            self.cache.move_to_end(tenant)
            return current[1]
        docs = {doc.id: doc for doc in records}
        posting = {}
        for doc in records:
            for word in set(tokens(doc.title + " " + doc.body)):
                posting.setdefault(word, set()).add(doc.id)
        index = (docs, posting, tuple(sorted(docs)))
        self.stats["index_builds"] += 1
        self.stats["documents_read"] += len(records)
        self.cache[tenant] = (revision, index)
        self.cache.move_to_end(tenant)
        while len(self.cache) > self.capacity:
            self.cache.popitem(last=False)
        return index

    def search(self, repository, query):
        with self._lock:
            return self._search(repository, query)

    def _search(self, repository, query):
        docs, posting, all_ids = self._index(repository, query.tenant)
        words = set(tokens(query.text))
        if words:
            lists = sorted((posting.get(word, set()) for word in words), key=len)
            candidate = set(lists[0])
            for values in lists[1:]:
                candidate.intersection_update(values)
            ids = sorted(candidate)
        else:
            ids = all_ids
        start = bisect_right(ids, query.after)
        page = ids[start:start + query.limit + 1]
        self.stats["page_rows"] += len(page)
        has_more = len(page) > query.limit
        page = page[:query.limit]
        return {"items": [{"id": doc_id, "title": docs[doc_id].title,
                           "version": docs[doc_id].version} for doc_id in page],
                "next_cursor": page[-1] if has_more else None}

"""Copy-on-publish batches: readers see a complete immutable tenant snapshot."""
import threading
from .models import Document


class Repository:
    def __init__(self):
        self._rows = {}
        self._revisions = {}
        self._snapshots = {}
        self._lock = threading.RLock()

    def apply(self, documents):
        documents = list(documents)
        with self._lock:
            candidate = dict(self._rows)
            affected = set()
            for doc in documents:
                if not isinstance(doc, Document):
                    raise ValueError("expected Document")
                key = (doc.tenant, doc.id)
                old = candidate.get(key)
                if old is not None and doc.version <= old.version:
                    raise ValueError("version must increase")
                candidate[key] = doc
                affected.add(doc.tenant)
            self._rows = candidate
            for tenant in affected:
                self._revisions[tenant] = self._revisions.get(tenant, 0) + 1
                self._snapshots[tenant] = tuple(doc for (owner, _), doc in self._rows.items() if owner == tenant)

    def snapshot(self, tenant):
        with self._lock:
            return (self._revisions.get(tenant, 0),
                    self._snapshots.get(tenant, ()))

    def delete(self, tenant, document_id, expected_version):
        with self._lock:
            key = (tenant, document_id)
            old = self._rows.get(key)
            if old is None:
                return False
            if old.version != expected_version:
                raise ValueError("version conflict")
            del self._rows[key]
            self._revisions[tenant] = self._revisions.get(tenant, 0) + 1
            self._snapshots[tenant] = tuple(doc for (owner, _), doc in self._rows.items() if owner == tenant)
            return True

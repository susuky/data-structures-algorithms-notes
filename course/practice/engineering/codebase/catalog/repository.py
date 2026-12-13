"""Copy-on-publish batches: readers see a complete immutable tenant snapshot."""
import threading
from .models import Document


class Repository:
    def __init__(self):
        self._rows = {}
        self._versions = {}  # Highest accepted version survives deletion.
        self._revisions = {}
        self._snapshots = {}
        self._lock = threading.RLock()

    def apply(self, documents):
        documents = list(documents)
        with self._lock:
            candidate = dict(self._rows)
            versions = dict(self._versions)
            affected = set()
            for doc in documents:
                if not isinstance(doc, Document):
                    raise ValueError("expected Document")
                key = (doc.tenant, doc.id)
                if doc.version <= versions.get(key, 0):
                    raise ValueError("version must increase, including after deletion")
                candidate[key] = doc
                versions[key] = doc.version
                affected.add(doc.tenant)
            self._rows = candidate
            self._versions = versions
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

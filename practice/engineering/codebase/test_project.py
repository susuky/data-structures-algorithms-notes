import argparse
import importlib
import random
import unittest
from concurrent.futures import ThreadPoolExecutor
from catalog.api import dispatch
from catalog.models import Document, Query, tokens
from catalog.repository import Repository
from catalog.service import CatalogService

parser = argparse.ArgumentParser()
parser.add_argument("--module", choices=("starter", "reference"), default="starter")
args, remaining = parser.parse_known_args()
impl = importlib.import_module(args.module)


def oracle(records, query):
    words = set(tokens(query.text))
    selected = sorted((d for d in records if d.tenant == query.tenant and d.id > query.after
                       and words <= set(tokens(d.title + " " + d.body))), key=lambda d: d.id)
    chosen = selected[:query.limit]
    return {"items": [{"id": d.id, "title": d.title, "version": d.version} for d in chosen],
            "next_cursor": chosen[-1].id if len(selected) > query.limit else None}


class CatalogTests(unittest.TestCase):
    def setUp(self):
        self.repo = Repository()
        self.service = CatalogService(self.repo, impl, cache_capacity=2)

    def add(self, tenant, doc_id, title, version=1, body=""):
        self.repo.apply([Document(tenant, doc_id, version, title, body)])

    def test_tenant_isolation_with_same_query(self):
        self.add("alpha", "a", "private report")
        self.add("beta", "b", "private report")
        self.assertEqual(self.service.search("alpha", "report")["items"][0]["id"], "a")
        self.assertEqual(self.service.search("beta", "report")["items"][0]["id"], "b")

    def test_update_invalidates_index(self):
        self.add("alpha", "a", "old")
        self.service.search("alpha", "new")
        self.add("alpha", "a", "new", version=2)
        self.assertEqual(self.service.search("alpha", "new")["items"][0]["version"], 2)

    def test_delete_invalidates_index(self):
        self.add("alpha", "a", "old")
        self.service.search("alpha")
        self.assertTrue(self.repo.delete("alpha", "a", expected_version=1))
        self.assertEqual(self.service.search("alpha")["items"], [])

    def test_filter_before_limit(self):
        self.repo.apply([Document("a", str(i), 1, "match" if i > 5 else "other") for i in range(10)])
        self.assertEqual([d["id"] for d in self.service.search("a", "match", limit=2)["items"]], ["6", "7"])

    def test_pages_are_sorted_disjoint_and_complete(self):
        self.repo.apply([Document("a", v, 1, "entry") for v in ("c", "a", "e", "b", "d")])
        seen, after = [], ""
        for _ in range(4):
            page = self.service.search("a", limit=2, after=after)
            seen.extend(d["id"] for d in page["items"])
            if page["next_cursor"] is None:
                break
            after = page["next_cursor"]
        self.assertEqual(seen, ["a", "b", "c", "d", "e"])

    def test_last_page_has_no_next_cursor(self):
        self.add("a", "one", "entry")
        self.assertIsNone(self.service.search("a", limit=1)["next_cursor"])

    def test_results_are_not_mutable_cache_aliases(self):
        self.add("a", "one", "original")
        result = self.service.search("a")
        result["items"][0]["title"] = "corrupted"
        result["items"].clear()
        self.assertEqual(self.service.search("a")["items"][0]["title"], "original")

    def test_token_and_case_contract(self):
        self.repo.apply([Document("a", "1", 1, "PYTHON Queue"), Document("a", "2", 1, "Pythonic queue"),
                         Document("a", "3", 1, "python", "Queue")])
        self.assertEqual([d["id"] for d in self.service.search("a", "PyThOn, queue")["items"]], ["1", "3"])

    def test_revision_changes_only_affected_tenant(self):
        self.add("a", "1", "x")
        before = self.repo.snapshot("a")
        self.add("b", "2", "y")
        self.assertEqual(self.repo.snapshot("a")[0], before[0])
        self.assertIs(self.repo.snapshot("a")[1], before[1])

    def test_batch_failure_is_atomic(self):
        self.add("a", "1", "original")
        before = self.repo.snapshot("a")
        with self.assertRaises(ValueError):
            self.repo.apply([Document("a", "2", 1, "new"), Document("a", "1", 1, "stale")])
        self.assertEqual(self.repo.snapshot("a"), before)

    def test_deleted_document_rejects_old_replays(self):
        self.add("a", "1", "current", version=3)
        self.assertTrue(self.repo.delete("a", "1", expected_version=3))
        before = self.repo.snapshot("a")
        for version in (1, 2, 3):
            with self.assertRaisesRegex(ValueError, "version must increase"):
                self.repo.apply([Document("a", "1", version, "stale replay")])
            self.assertEqual(self.repo.snapshot("a"), before)
        self.assertEqual(self.service.search("a")["items"], [])

    def test_deleted_document_can_be_recreated_with_higher_version(self):
        self.add("a", "1", "old", version=3)
        self.service.search("a")
        self.repo.delete("a", "1", expected_version=3)
        self.assertEqual(self.service.search("a")["items"], [])
        self.add("a", "1", "recreated", version=4)
        result = self.service.search("a")["items"]
        self.assertEqual(result, [{"id": "1", "title": "recreated", "version": 4}])

    def test_failed_batch_does_not_advance_deleted_version(self):
        self.add("a", "1", "old", version=3)
        self.repo.delete("a", "1", expected_version=3)
        before = self.repo.snapshot("a")
        with self.assertRaises(ValueError):
            self.repo.apply([Document("a", "1", 4, "candidate"),
                             Document("a", "1", 3, "stale")])
        self.assertEqual(self.repo.snapshot("a"), before)
        self.add("a", "1", "valid retry", version=4)
        self.assertEqual(self.service.search("a")["items"][0]["version"], 4)

    def test_version_conflict_does_not_delete(self):
        self.add("a", "1", "original", version=3)
        with self.assertRaises(ValueError):
            self.repo.delete("a", "1", expected_version=2)
        self.assertEqual(len(self.repo.snapshot("a")[1]), 1)

    def test_api_contract_invalid_inputs(self):
        self.assertEqual(dispatch(self.service, [])["status"], 400)
        self.assertEqual(dispatch(self.service, {"query": []})["status"], 400)
        for limit in (0, 101, True, "5"):
            self.assertEqual(dispatch(self.service, {"query": {"tenant": "a", "limit": limit}})["status"], 400)
        self.assertEqual(dispatch(self.service, {"query": {}})["status"], 400)
        self.assertEqual(dispatch(self.service, {"path": "/missing"})["status"], 404)
        self.assertEqual(dispatch(self.service, {"method": "POST", "path": "/documents", "documents": [
            {"tenant": "a", "id": "x", "version": 1, "title": []}]})["status"], 400)

    def test_concurrent_tenant_queries_during_lru_eviction(self):
        for tenant in range(8):
            self.add(str(tenant), str(tenant), "report")
        def query(tenant):
            return self.service.search(str(tenant), "report")["items"][0]["id"]
        inputs = [i % 8 for i in range(160)]
        with ThreadPoolExecutor(max_workers=8) as pool:
            self.assertEqual(list(pool.map(query, inputs)), list(map(str, inputs)))

    def test_cache_is_bounded(self):
        for i in range(5):
            self.add(str(i), "1", "topic " + str(i))
            self.service.search(str(i), str(i))
        self.assertLessEqual(len(self.service.engine.cache), 2)

    def test_repeated_queries_share_one_index(self):
        self.repo.apply([Document("a", "%05d" % i, 1, "topic%d" % (i % 20)) for i in range(1000)])
        for i in range(20):
            self.service.search("a", "topic%d" % i, limit=5)
        self.assertEqual(self.service.engine.stats["index_builds"], 1)
        self.assertEqual(self.service.engine.stats["documents_read"], 1000)
        self.assertLessEqual(self.service.engine.stats["page_rows"], 120)

    def test_seeded_oracle_through_updates_and_pagination(self):
        rng = random.Random(9301)
        records = [Document("a" if i % 2 else "b", "%03d" % i, 1,
                            " ".join(rng.sample(["red", "blue", "green", "yellow"], 2)))
                   for i in range(80)]
        self.repo.apply(records)
        for turn in range(80):
            tenant = rng.choice(["a", "b"])
            query = Query(tenant, rng.choice(["red", "blue green", "", "absent"]), rng.randint(1, 10),
                          "%03d" % rng.randrange(80) if turn % 3 == 0 else "")
            self.assertEqual(self.service.search(query.tenant, query.text, query.limit, query.after),
                             oracle(records, query))
            if turn % 10 == 0:
                old = records[turn]
                changed = Document(old.tenant, old.id, old.version + 1, "red green")
                records[turn] = changed
                self.repo.apply([changed])


if __name__ == "__main__":
    unittest.main(argv=["test_project.py"] + remaining, verbosity=2)

from .models import Document, Query


class CatalogService:
    def __init__(self, repository, engine_module, cache_capacity=4):
        self.repository = repository
        self.engine = engine_module.Engine(cache_capacity=cache_capacity)

    def search(self, tenant, text="", limit=20, after=""):
        query = Query(tenant, text, limit, after)
        return self.engine.search(self.repository, query)

    def publish(self, rows):
        documents = [Document(**row) for row in rows]
        self.repository.apply(documents)
        return {"published": len(documents)}

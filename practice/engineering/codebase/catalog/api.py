"""Pure HTTP-like request adapter; CLI and tests share the same boundary."""


def dispatch(service, request):
    try:
        if not isinstance(request, dict):
            raise ValueError("request must be an object")
        method, path = request.get("method", "GET"), request.get("path", "/search")
        if method == "GET" and path == "/search":
            query = request.get("query", {})
            if not isinstance(query, dict):
                raise ValueError("query must be an object")
            body = service.search(query.get("tenant"), query.get("text", ""),
                                  query.get("limit", 20), query.get("after", ""))
            return {"status": 200, "body": body}
        if method == "POST" and path == "/documents":
            return {"status": 201, "body": service.publish(request.get("documents", []))}
        return {"status": 404, "body": {"error": "route not found"}}
    except (ValueError, TypeError) as exc:
        return {"status": 400, "body": {"error": str(exc)}}

"""python cli.py --module reference --demo, or stream JSON requests on stdin."""
import argparse
import importlib
import json
import sys
from catalog.api import dispatch
from catalog.repository import Repository
from catalog.service import CatalogService


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--module", choices=("starter", "reference"), default="starter")
    parser.add_argument("--demo", action="store_true")
    args = parser.parse_args()
    service = CatalogService(Repository(), importlib.import_module(args.module))
    if args.demo:
        requests = [
            {"method": "POST", "path": "/documents", "documents": [
                {"tenant": "alpha", "id": "a1", "version": 1, "title": "Python queue"},
                {"tenant": "beta", "id": "b1", "version": 1, "title": "Python secrets"}]},
            {"query": {"tenant": "alpha", "text": "python"}},
            {"query": {"tenant": "beta", "text": "python"}},
            {"query": {"tenant": "alpha", "text": "python", "limit": 0}}
        ]
    else:
        requests = (json.loads(line) for line in sys.stdin if line.strip())
    for request in requests:
        print(json.dumps(dispatch(service, request), ensure_ascii=False))


if __name__ == "__main__":
    main()

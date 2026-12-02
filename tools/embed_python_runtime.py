"""Embed the pinned Pyodide core so file:// Python practice works without a network."""
from __future__ import annotations
import base64
import gzip
import json
from pathlib import Path

VERSION = "314.0.8"
FILES = ("pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json")

def runtime_script(root: Path) -> str:
    folder = root / "vendor" / "pyodide"
    payload = {"version": VERSION, "files": {
        name: base64.b64encode(gzip.compress((folder / name).read_bytes(), mtime=0)).decode("ascii")
        for name in FILES
    }}
    return '<script type="application/json" id="arena-python-runtime">' + json.dumps(payload, separators=(",", ":")) + "</script>"

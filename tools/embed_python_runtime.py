"""Embed the pinned Pyodide core so file:// Python practice works without a network."""
from __future__ import annotations
import base64
import gzip
import io
import json
from pathlib import Path

VERSION = "314.0.8"
FILES = ("pyodide.mjs", "pyodide.asm.mjs", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json")

def gzip_bytes(content):
    """Use the same gzip header on Windows, Linux and Python 3.9+."""
    buffer = io.BytesIO()
    with gzip.GzipFile(fileobj=buffer, mode="wb", filename="", mtime=0, compresslevel=9) as stream:
        stream.write(content)
    return buffer.getvalue()

def runtime_script(root: Path, standalone=True, output=None) -> str:
    folder = root / "vendor" / "pyodide"
    payload = {"version": VERSION, "files": {
        name: base64.b64encode(gzip_bytes(
            (folder / name).read_text(encoding="utf-8").encode("utf-8")
            if name.endswith((".mjs", ".json")) else (folder / name).read_bytes()
        )).decode("ascii")
        for name in FILES
    }}
    if not standalone:
        folder = output.parent / 'assets'
        folder.mkdir(parents=True, exist_ok=True)
        with (folder / 'python-runtime.js').open('w', encoding='utf-8', newline='\n') as stream:
            stream.write('window.CoursePythonRuntime=' + json.dumps(payload, separators=(',', ':')) + ';\n')
        payload = {'version': VERSION, 'src': 'assets/python-runtime.js'}
    return '<script type="application/json" id="arena-python-runtime">' + json.dumps(payload, separators=(",", ":")) + "</script>"

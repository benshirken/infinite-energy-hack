#!/usr/bin/env python3
"""
I.E.S. local dev server — like `python3 -m http.server`, but with HTTP Range
support. The documentation page's 50-minute acoustic track can only be scrubbed
when the server honours Range requests; the stdlib server does not, so seeking
resets to 0. Real web hosts (GitHub Pages, Netlify, nginx, S3, …) all support
Range, so this only matters for local preview.

Usage:   python3 serve.py          (serves this folder on http://localhost:8800)
         python3 serve.py 9000     (custom port)
Serve from the REPO ROOT so the /ieh/ pages can link back with ../index.html.
"""
import http.server
import os
import re
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8800


class RangeHandler(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        # local dev: never serve stale CSS/JS/HTML from the browser cache
        self.send_header("Cache-Control", "no-cache, no-store, must-revalidate")
        super().end_headers()

    def do_GET(self):
        rng = self.headers.get("Range")
        path = self.translate_path(self.path)
        if rng and os.path.isfile(path):
            self._serve_range(path, rng)
        else:
            super().do_GET()

    def _serve_range(self, path, rng):
        size = os.path.getsize(path)
        m = re.match(r"bytes=(\d*)-(\d*)\s*$", rng.strip())
        if not m:
            self.send_error(400, "Malformed Range header")
            return
        g1, g2 = m.group(1), m.group(2)
        if g1 == "":                              # suffix range: last N bytes
            length = int(g2 or 0)
            start, end = max(0, size - length), size - 1
        else:
            start = int(g1)
            end = int(g2) if g2 else size - 1
        end = min(end, size - 1)
        if start > end or start >= size:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            self.end_headers()
            return
        length = end - start + 1
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(path))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(length))
        self.end_headers()
        with open(path, "rb") as f:
            f.seek(start)
            remaining = length
            while remaining > 0:
                chunk = f.read(min(64 * 1024, remaining))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    break
                remaining -= len(chunk)


if __name__ == "__main__":
    os.chdir(os.path.dirname(os.path.abspath(__file__)))
    with http.server.ThreadingHTTPServer(("", PORT), RangeHandler) as httpd:
        print(f"I.E.S. dev server (with Range support) → http://localhost:{PORT}/")
        print("Open the live site at /, the documentation at /ieh/. Ctrl+C to stop.")
        httpd.serve_forever()

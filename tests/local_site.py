"""Serve the real local JournalWE scripts to Playwright without accessing the network."""
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
SCRIPTS = {
    "/assets/national-art.js",
    "/assets/ranking-art.js",
    "/assets/obus-art.js",
    "/js/level-histogram.js",
}


def serve_local_site(route, html):
    url = urlsplit(route.request.url)
    if url.scheme == "https" and url.netloc == "localhost":
        if url.path == "/":
            route.fulfill(content_type="text/html", body=html)
            return
        if url.path in SCRIPTS:
            route.fulfill(content_type="application/javascript",
                          body=(ROOT / url.path.lstrip("/")).read_text(encoding="utf-8"))
            return
    route.abort()

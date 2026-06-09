"""no-cache dev server for previewing the site"""

import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8128


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, max-age=0")
        self.send_header("Pragma", "no-cache")
        super().end_headers()

    def log_message(self, *args):
        pass


handler = partial(NoCacheHandler, directory=str(ROOT))
print(f"Serving {ROOT} at http://127.0.0.1:{PORT} (no-cache)")
ThreadingHTTPServer(("127.0.0.1", PORT), handler).serve_forever()

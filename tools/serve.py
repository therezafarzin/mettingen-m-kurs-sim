#!/usr/bin/env python3
"""Lokaler Webserver mit HTTP-Range-Unterstützung (Safari braucht Range für <audio>;
`python3 -m http.server` unterstützt das nicht).  Start:  python3 tools/serve.py [Port]  →  http://localhost:8000"""
import http.server, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)
    def send_head(self):
        rng = self.headers.get('Range'); path = self.translate_path(self.path)
        m = re.match(r'bytes=(\d*)-(\d*)$', rng or '')
        if not (m and os.path.isfile(path)): return super().send_head()
        size = os.path.getsize(path); a, b = m.groups()
        start = int(a) if a else max(0, size - int(b or 0)); end = int(b) if (a and b) else size - 1
        if start >= size or start > end: self.send_error(416); return None
        end = min(end, size - 1); f = open(path, 'rb'); f.seek(start); self._left = end - start + 1
        self.send_response(206); self.send_header('Content-Type', self.guess_type(path))
        self.send_header('Content-Range', f'bytes {start}-{end}/{size}'); self.send_header('Content-Length', str(self._left))
        self.send_header('Accept-Ranges', 'bytes'); self.end_headers(); return f
    def copyfile(self, src, dst):
        left = getattr(self, '_left', None)
        if left is None: return super().copyfile(src, dst)
        while left > 0:
            buf = src.read(min(65536, left))
            if not buf: break
            dst.write(buf); left -= len(buf)
        self._left = None
    def end_headers(self):
        self.send_header('Accept-Ranges', 'bytes'); self.send_header('Cache-Control', 'no-cache'); super().end_headers()
    def log_message(self, *a): pass
    def guess_type(self, p): return 'audio/mp4' if p.endswith('.m4a') else super().guess_type(p)
if __name__ == '__main__':
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print(f'http://localhost:{port}  (Strg+C beendet)'); http.server.ThreadingHTTPServer(('127.0.0.1', port), H).serve_forever()

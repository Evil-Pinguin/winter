#!/usr/bin/env python3
"""Локальный сервер без кэша — чтобы всегда видеть свежую сборку.

Запуск: python3 serve.py [порт]   (по умолчанию 8000)
"""
import sys
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store, no-cache, must-revalidate')
        self.send_header('Pragma', 'no-cache')
        super().end_headers()

    def send_head(self):
        # игнорируем условные заголовки — браузер не отдаёт304
        for h in ('If-Modified-Since', 'If-None-Match'):
            if self.headers.get(h) is not None:
                del self.headers[h]
        return super().send_head()

    def log_message(self, fmt, *args):
        pass


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    server = ThreadingHTTPServer(('0.0.0.0', port), NoCacheHandler)
    print(f'Сервер без кэша: http://localhost:{port}')
    server.serve_forever()


if __name__ == '__main__':
    main()

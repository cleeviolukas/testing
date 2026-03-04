#!/usr/bin/env python3
"""Simple CORS proxy for PumpFun API"""
import http.server
import urllib.request
import urllib.error
import json
import ssl

PORT = 8877
TARGET = 'https://frontend-api-v3.pump.fun'

# Disable SSL verification for simplicity
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

class CORSProxyHandler(http.server.BaseHTTPRequestHandler):
    def do_OPTIONS(self):
        self.send_response(204)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
        self.end_headers()

    def do_GET(self):
        target_url = TARGET + self.path
        try:
            req = urllib.request.Request(target_url)
            req.add_header('User-Agent', 'Mozilla/5.0')
            req.add_header('Accept', 'application/json')
            with urllib.request.urlopen(req, context=ctx, timeout=10) as resp:
                data = resp.read()
                self.send_response(200)
                self.send_header('Content-Type', 'application/json')
                self.send_header('Access-Control-Allow-Origin', '*')
                self.end_headers()
                self.wfile.write(data)
        except Exception as e:
            self.send_response(502)
            self.send_header('Content-Type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({'error': str(e)}).encode())

    def log_message(self, format, *args):
        # Minimal logging
        pass

if __name__ == '__main__':
    server = http.server.HTTPServer(('', PORT), CORSProxyHandler)
    print(f'PumpFun CORS proxy on http://localhost:{PORT}')
    print(f'Proxying → {TARGET}')
    server.serve_forever()

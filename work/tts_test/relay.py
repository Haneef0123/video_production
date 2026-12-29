from http.server import BaseHTTPRequestHandler, HTTPServer
class H(BaseHTTPRequestHandler):
    def do_POST(self):
        n=int(self.headers.get('Content-Length',0)); data=self.rfile.read(n)
        open('/Users/haneefshaikh/Documents/Video_production/work/tts_test/url.txt','wb').write(data)
        self.send_response(200); self.end_headers(); self.wfile.write(b'ok')
    def log_message(self,*a): pass
HTTPServer(('127.0.0.1',8791),H).serve_forever()

# mock_server.py
from http.server import BaseHTTPRequestHandler, HTTPServer
import json

class SimpleHandler(BaseHTTPRequestHandler):
    def do_POST(self):
        # Berikan status 200 OK tanpa validasi apa pun
        self.send_response(200)
        self.send_header('Content-Type', 'application/json')
        self.end_headers()
        
        # Respon standar agar SDK tidak error saat parsing
        response = {
            "id": "chatcmpl-mock",
            "object": "chat.completion",
            "created": 1234567,
            "model": "gpt-3.5-turbo",
            "choices": [{
                "index": 0,
                "message": {
                    "role": "assistant",
                    "content": "Halo! Saya simulator lokal. Request Anda berhasil diterima!"
                },
                "finish_reason": "stop"
            }]
        }
        self.wfile.write(json.dumps(response).encode('utf-8'))

    def log_message(self, format, *args):
        # Agar terminal tidak penuh dengan log request, kita ringkas saja
        return

def run():
    print("🚀 Simulator Lokal 'Anti-Gagal' berjalan di http://localhost:4000")
    server_address = ('', 4000)
    httpd = HTTPServer(server_address, SimpleHandler)
    httpd.serve_forever()

if __name__ == '__main__':
    run()
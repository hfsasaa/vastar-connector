🤖 Gemini Stream SSE Connector - TypeScript
Streaming Chat Completions with Google Gemini using Vastar TypeScript SDK

📚 Documentation
TypeScript SDK Usage Guide - Panduan lengkap penggunaan Vastar TypeScript SDK ⭐

Gemini API Reference - Dokumentasi resmi Google Generative AI.

📋 Overview
Contoh ini mendemonstrasikan cara membangun konektor Google Gemini menggunakan Vastar Connector SDK for TypeScript. Konektor ini dirancang untuk performa tinggi dengan fitur:

✅ Streaming Chat Completions - Dukungan penuh SSE (Server-Sent Events).

✅ Optimized for Gemini 2.5 Flash - Latensi rendah untuk respon cepat.

✅ FlatBuffers IPC - Komunikasi biner super cepat antara SDK dan Vastar Runtime.

✅ System Isolation - Berjalan secara aman di lingkungan WSL Ubuntu via Unix Domain Socket.

✅ Modern TypeScript - Type-safety penuh dengan pola Async/Await.

🚀 Quick Start
Prerequisites
Node.js 18+ - Download

Vastar Runtime - Harus sudah berjalan di WSL.

Gemini API Key - Dapatkan di Google AI Studio.

Step 1: Install Dependencies
Bash
npm install

Step 2: Configure
Salin contoh file konfigurasi:
Bash
cp config.example.yaml config.yaml
# Edit config.yaml untuk memastikan socket_path mengarah ke lokasi yang benar

Step 3: Jalankan Vastar Runtime
Jalankan runtime dari root direktori utama:
Bash
cd ../../
./start_runtime.sh

Step 4: Run Gemini Connector
Bash
# Set API Key Anda
export GEMINI_API_KEY="AIzaSy..."
# Jalankan aplikasi
npm start

📖 Usage Example
Transformasi Pesan ke Format Gemini
SDK ini secara otomatis menangani konversi pesan ke struktur contents dan parts milik Gemini:
TypeScript
// Contoh implementasi di src/index.ts
const response = await client.executeHTTP({
  method: 'POST',
  url: 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:streamGenerateContent',
  headers: {
    'Content-Type': 'application/json',
    'x-goog-api-key': process.env.GEMINI_API_KEY,
  },
  body: JSON.stringify({
    contents: [{ 
      parts: [{ text: "Explain quantum computing in simple terms." }] 
    }]
  }),
});

📦 Project Structure
gemini-stream-sse-connector/
├── src/
│   └── index.ts          # Implementasi utama konektor Gemini
├── config.yaml           # Konfigurasi Runtime & API
├── config.example.yaml   # Contoh template konfigurasi
├── package.json          # npm dependencies
├── tsconfig.json         # TypeScript compiler settings
└── README.md             # File dokumentasi ini

🔧 Configuration
config.yaml
YAML
# Gemini API Configuration
gemini:
  api_key: ${GEMINI_API_KEY}    # Diambil otomatis dari environment variable
  base_url: "https://generativelanguage.googleapis.com"
  model: "gemini-2.5-flash"
  timeout_ms: 60000

# Vastar Runtime Configuration
runtime:
  socket_path: "/tmp/vastar-connector-runtime.sock"
  tenant_id: "gemini-connector"
  workspace_id: "default"

🎓 Architecture & Flow
System Architecture
┌─────────────────────────────────────────────────────┐
│      Gemini Connector (TypeScript)                  │
│   - Skema Request Google (Contents/Parts)           │
│   - Manajemen API Key                               │
└──────────────────┬──────────────────────────────────┘
                   │ Menggunakan
                   ▼
┌─────────────────────────────────────────────────────┐
│      Vastar TypeScript SDK                          │
│   - RuntimeClient (Unix Socket IPC)                 │
│   - SSEParser (Gemini Stream Logic)                 │
└──────────────────┬──────────────────────────────────┘
                   │ IPC (FlatBuffers Biner)
                   ▼
┌─────────────────────────────────────────────────────┐
│      Vastar Connector Runtime (Daemon)               │
│   - HTTP Transport (Streaming Support)              │
│   - Connection Pooling                              │
└──────────────────┬──────────────────────────────────┘
                   │ HTTPS (Internet)
                   ▼
┌─────────────────────────────────────────────────────┐
│      Google Gemini API                              │
│   - Generative Language Endpoint                    │
└─────────────────────────────────────────────────────┘

📊 Example Output
🚀 Gemini Connector Active via Vastar Runtime...
═════════════════════════════════════════════════════

📡 Testing connection to Google Gemini API...
✅ Connection successful!

Example 1: Streaming Chat Completion
─────────────────────────────────────────────────────────────
User: Explain quantum computing in simple terms.
AI: Imagine a regular computer as a light switch... 
(Teks mengalir secara real-time...)
─────────────────────────────────────────────────────────────
✅ All examples completed successfully!

🐛 Troubleshooting
Error: Socket not found
Sebab: Vastar Runtime belum dijalankan. Solusi: Jalankan ./start_runtime.sh di root direktori.

Error: 401 Unauthorized
Sebab: GEMINI_API_KEY belum diset atau salah. Solusi: Jalankan export GEMINI_API_KEY="KEY_ANDA".

Error: 404 Not Found
Sebab: URL endpoint atau nama model salah di konfigurasi. Solusi: Pastikan menggunakan model gemini-2.5-flash.

Built with ❤️ using Vastar TypeScript SDK for High Performance AI Integration
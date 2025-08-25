Revolt Voice Assistant

A real-time voice assistant built using Node.js, WebSockets, and Google Generative AI Realtime API.
It enables users to interact with AI via speech input and output, supporting barge-in (interruptions while AI is speaking).

📌 Features

🎙️ Real-time speech input (microphone → AI).

🗣️ AI speech responses streamed back to the browser.

⏸️ Barge-in support (interrupt/stop AI mid-response).

🔄 Full duplex communication using WebSockets.

🌐 Frontend (React/Vite) for browser interaction.

⚙️ Tech Stack
Backend (server/)

Node.js → Handles WebSocket connections.

ws → WebSocket server for real-time streaming.

dotenv → Loads environment variables from .env.

@google/generative-ai → Google Gemini AI SDK (Realtime API).

fs / path → File system & path handling (system prompt loading).

Frontend (web/)

React + Vite → Modern frontend framework & dev server.

WebSocket API (Browser) → Connects to backend.

pcm-player.js → Plays streamed PCM audio in the browser.

🚀 Setup & Run
1. Clone Repository
git clone https://github.com/<your-username>/revolt-voice.git
cd revolt-voice

2. Server Setup (server/)
cd server
npm install


Create a .env file (copy from example):

cp .env.example .env   # (On Windows: use `copy .env.example .env`)


Inside .env, add your Google AI Studio API Key:

GOOGLE_API_KEY=your_api_key_here


Start the server:

npm run dev


✅ If successful, you’ll see:

WebSocket server listening on ws://localhost:8080

3. Frontend Setup (web/)
cd ../web
npm install
npm run dev


Now open the browser at:
👉 http://localhost:5173

📂 Project Structure
revolt-voice/
│
├── server/                # Backend (Node.js)
│   ├── index.js           # Main WebSocket + AI connection logic
│   ├── .env.example       # Example environment config
│   └── system-prompt.txt  # System instructions for AI
│
├── web/                   # Frontend (React + Vite)
│   ├── src/
│   │   ├── main.jsx       # React entry point
│   │   ├── App.jsx        # Main app UI
│   │   └── pcm-player.js  # Audio player utility
│   └── vite.config.js
│
└── README.md              # Project documentation

🛠️ Why These Choices?

Node.js + ws → Lightweight real-time server for streaming audio & text.

Google Generative AI (Realtime) → Low-latency AI interaction with speech.

dotenv → Secure API key management.

React + Vite → Fast development & modern frontend stack.

WebSocket → Full-duplex channel (better than HTTP for streaming audio).

PCM Player → Handles raw AI audio output smoothly in browser.

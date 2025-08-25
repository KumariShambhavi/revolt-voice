// server/index.js
import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import { WebSocketServer } from 'ws';
import { GoogleGenerativeAI } from '@google/generative-ai';

const INPUT_SAMPLE_RATE = 16000;

// Initialize the AI SDK
const ai = new GoogleGenerativeAI({
  apiKey: process.env.GENERATIVE_AI_API_KEY || process.env.GOOGLE_API_KEY
});

// Build session config
const config = {
  realtimeInputConfig: {
    automaticActivityDetection: {
      disabled: false,
      silenceDurationMs: 120
    }
  },
  systemInstruction: fs.readFileSync(
  path.join(process.cwd(), 'system-prompt.txt'),
  'utf8'
)

};

// Launch WebSocket server
const wss = new WebSocketServer({ port: 8080 });

wss.on('connection', async (client) => {
  console.log('Client connected');

  const session = await ai.live.connect({
    model: 'gemini-2.5-flash-preview-native-audio-dialog',
    config,
    callbacks: {
      onopen: () => console.log('Live session opened'),
      onmessage: (message) => client.send(JSON.stringify(message)),
      onerror: (e) => {
        console.error('Live error', e);
        client.send(JSON.stringify({ type: 'error', message: e.message }));
      },
      onclose: (e) => {
        console.log('Live closed', e?.reason);
        client.send(JSON.stringify({ type: 'closed', reason: e?.reason }));
      }
    }
  });

  client.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw);
    } catch {
      return;
    }

    if (msg.type === 'audio') {
      session.sendRealtimeInput({
        audio: { data: msg.data, mimeType: `audio/pcm;rate=${INPUT_SAMPLE_RATE}` }
      });
    } else if (msg.type === 'audioStreamEnd') {
      session.sendRealtimeInput({ audioStreamEnd: true });
    } else if (msg.type === 'text') {
      session.sendClientContent({
        turns: { role: 'user', parts: [{ text: msg.text }] },
        turnComplete: true
      });
    } else if (msg.type === 'stop') {
      client.send(JSON.stringify({ type: 'ui-stop' }));
    }
  });

  client.on('close', () => {
    try {
      session.close();
    } catch {}
    console.log('Client disconnected');
  });
});

console.log('WebSocket server listening on ws://localhost:8080');

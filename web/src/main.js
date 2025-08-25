import { PCMPlayer } from './pcm-player.js';

const logEl = document.getElementById('log');
const textEl = document.getElementById('text');
const btnConnect = document.getElementById('connect');
const btnMute = document.getElementById('mute');
const btnStop = document.getElementById('stop');

let ws, media, reader, playing = false;
let micEnabled = false;
const pcmPlayer = new PCMPlayer(24000);

function log(...args){
  logEl.textContent += args.join(' ') + '\n';
  logEl.scrollTop = logEl.scrollHeight;
}

async function openMic(){
  if (micEnabled) return; micEnabled = true;
  media = await navigator.mediaDevices.getUserMedia({
    audio: { channelCount: 1, sampleRate: 16000, noiseSuppression: true, echoCancellation: true, autoGainControl: true }
  });

  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 16000 });
  const src = ctx.createMediaStreamSource(media);
  const processor = ctx.createScriptProcessor(4096, 1, 1);
  src.connect(processor); processor.connect(ctx.destination);

  processor.onaudioprocess = (e) => {
    if (!ws || ws.readyState !== 1) return;
    const input = e.inputBuffer.getChannelData(0);
    // float32 [-1,1] -> int16 PCM
    const int16 = new Int16Array(input.length);
    for (let i=0;i<input.length;i++) int16[i] = Math.max(-1, Math.min(1, input[i])) * 0x7fff;
    const b64 = btoa(String.fromCharCode(...new Uint8Array(int16.buffer)));
    ws.send(JSON.stringify({ type: 'audio', data: b64 }));
  };
  btnMute.textContent = 'Mic: On';
}

function closeMic(){
  micEnabled = false;
  media?.getTracks().forEach(t => t.stop());
  ws?.send(JSON.stringify({ type: 'audioStreamEnd' }));
  btnMute.textContent = 'Mic: Off';
}

async function connect(){
  if (ws && ws.readyState === 1) return;
  ws = new WebSocket(`ws://${location.hostname}:8080`);
  ws.onopen = async () => { 
    log('WS connected'); 
    await pcmPlayer.init(); 
    await pcmPlayer.resume(); 
  };
  ws.onmessage = async (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.serverContent?.interrupted){
      pcmPlayer.clear(); playing = false; log('[VAD] Model interrupted by user speech');
      return;
    }
    if (msg.data){
      const bin = atob(msg.data); const bytes = new Uint8Array(bin.length);
      for (let i=0;i<bin.length;i++) bytes[i] = bin.charCodeAt(i);
      const pcm = new Int16Array(bytes.buffer);
      pcmPlayer.pushInt16(pcm); playing = true;
      return;
    }
    if (msg.text){ log('[text]', msg.text); }
    if (msg.type === 'ui-stop'){ pcmPlayer.clear(); playing = false; }
    if (msg.type === 'error'){ log('[error]', msg.message); }
  };
  ws.onclose = () => log('WS closed');
}

btnConnect.onclick = connect;

btnMute.onclick = async () => {
  if (!micEnabled) await openMic(); else closeMic();
};

btnStop.onclick = () => { ws?.send(JSON.stringify({ type: 'stop' })); };

textEl.addEventListener('keydown', e => {
  if (e.key === 'Enter' && textEl.value.trim()){
    ws?.send(JSON.stringify({ type: 'text', text: textEl.value.trim() }));
    textEl.value = '';
  }
});

// Push-to-talk with Space key
window.addEventListener('keydown', async (e) => { 
  if (e.code === 'Space' && !micEnabled) { 
    e.preventDefault(); await openMic(); 
  }
});
window.addEventListener('keyup',   (e) => { 
  if (e.code === 'Space' && micEnabled) { 
    e.preventDefault(); closeMic(); 
  }
});

// audio.js – small helpers for PCM/WAV and chunking


export const INPUT_SAMPLE_RATE = 16000; // Live API expects 16k mono PCM input
export const OUTPUT_SAMPLE_RATE = 24000; // Live API returns 24k mono PCM


export function toBase64PCM(int16Array) {
return Buffer.from(int16Array.buffer).toString('base64');
}


export function concatInt16(chunks) {
const total = chunks.reduce((n, c) => n + c.length, 0);
const out = new Int16Array(total);
let off = 0;
for (const c of chunks) { out.set(c, off); off += c.length; }
return out;
}


// Optionally wrap PCM to a tiny WAV header (not needed for Live API, but useful for debug)
export function pcmToWav(int16, sampleRate = OUTPUT_SAMPLE_RATE) {
const numFrames = int16.length;
const byteRate = sampleRate * 2; // mono, 16‑bit
const blockAlign = 2;
const buffer = Buffer.alloc(44 + numFrames * 2);
buffer.write('RIFF', 0);
buffer.writeUInt32LE(36 + numFrames * 2, 4);
buffer.write('WAVEfmt ', 8);
buffer.writeUInt32LE(16, 16); // PCM chunk size
buffer.writeUInt16LE(1, 20); // PCM format
buffer.writeUInt16LE(1, 22); // mono
buffer.writeUInt32LE(sampleRate, 24);
buffer.writeUInt32LE(byteRate, 28);
buffer.writeUInt16LE(blockAlign, 32);
buffer.writeUInt16LE(16, 34); // bits per sample
buffer.write('data', 36);
buffer.writeUInt32LE(numFrames * 2, 40);
Buffer.from(int16.buffer).copy(buffer, 44);
return buffer;
}
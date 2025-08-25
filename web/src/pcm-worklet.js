class PCMPlayerProcessor extends AudioWorkletProcessor {
constructor(){
super();
this.queue = [];
this.port.onmessage = e => {
if (e.data?.type === 'push') this.queue.push(e.data.frames);
if (e.data?.type === 'clear') this.queue = [];
};
}
process(inputs, outputs){
const output = outputs[0];
const ch0 = output[0];
ch0.fill(0);
if (this.queue.length === 0) return true;
const frames = this.queue.shift();
const len = Math.min(ch0.length, frames.length);
for (let i=0; i<len; i++) ch0[i] = frames[i] / 32768; // int16 -> float
return true;
}
}
registerProcessor('pcm-player', PCMPlayerProcessor);
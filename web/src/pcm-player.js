export class PCMPlayer {
  constructor(sampleRate = 24000){
    this.sampleRate = sampleRate;
    this.ctx = null; this.node = null; this.port = null;
  }
  async init(){
    if (!this.ctx){
      this.ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: this.sampleRate });
      await this.ctx.audioWorklet.addModule('/src/pcm-worklet.js');
      this.node = new AudioWorkletNode(this.ctx, 'pcm-player');
      this.node.connect(this.ctx.destination);
      this.port = this.node.port;
    }
  }
  async resume(){ 
    if (this.ctx?.state !== 'running') await this.ctx.resume(); 
  }
  pushInt16(int16Array){ 
    this.port?.postMessage({ type: 'push', frames: int16Array }); 
  }
  clear(){ 
    this.port?.postMessage({ type: 'clear' }); 
  }
}

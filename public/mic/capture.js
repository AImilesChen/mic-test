/* The browser connects this node through a muted gain. No mic sound is monitored. */
class MicCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Float32Array(1024);
    this.size = 0;
    this.port.onmessage = () => this.flush();
  }
  flush() {
    if (!this.size) return;
    const chunk = this.buffer.slice(0, this.size);
    this.port.postMessage(chunk, [chunk.buffer]);
    this.size = 0;
  }
  process(inputs) {
    const input = inputs[0]?.[0];
    if (input) for (const value of input) {
      this.buffer[this.size++] = value;
      if (this.size === this.buffer.length) this.flush();
    }
    return true;
  }
}
registerProcessor('mic-capture', MicCapture);

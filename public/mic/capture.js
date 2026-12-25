/* The browser connects this node through a muted gain. No mic sound is monitored. */
class MicCapture extends AudioWorkletProcessor {
  constructor() {
    super();
    this.buffer = new Float32Array(1024);
    this.size = 0;
    this.stopped = false;
    this.stopRequested = false;
    this.receivedInput = false;
    this.port.onmessage = ({ data }) => {
      if (data !== 'flush' || this.stopped) return;
      this.stopRequested = true;
      if (this.receivedInput) this.finish();
    };
  }
  finish() {
    this.stopped = true;
    this.flush();
    // Acknowledge after the last chunk, even at an exact buffer boundary.
    this.port.postMessage('flushed');
  }
  flush() {
    if (!this.size) return;
    const chunk = this.buffer.slice(0, this.size);
    this.port.postMessage(chunk, [chunk.buffer]);
    this.size = 0;
  }
  process(inputs) {
    if (this.stopped) return false;
    const input = inputs[0]?.[0];
    if (input?.length) {
      this.receivedInput = true;
      for (const value of input) {
        this.buffer[this.size++] = value;
        if (this.size === this.buffer.length) this.flush();
      }
      if (this.stopRequested) this.finish();
    }
    return !this.stopped;
  }
}
registerProcessor('mic-capture', MicCapture);

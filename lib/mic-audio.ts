/** Encode only the recorded mono microphone samples; do not pad silence. */
export function encodeMicWav(chunks: Float32Array[], rate: number) {
  const count = chunks.reduce((n, chunk) => n + chunk.length, 0);
  if (!count) throw new Error('No microphone samples captured');
  const buffer = new ArrayBuffer(44 + count * 2);
  const view = new DataView(buffer);
  const tag = (offset: number, value: string) => [...value].forEach((c, i) => view.setUint8(offset + i, c.charCodeAt(0)));
  const u32 = (offset: number, value: number) => view.setUint32(offset, value, true);
  const u16 = (offset: number, value: number) => view.setUint16(offset, value, true);
  tag(0, 'RIFF'); u32(4, buffer.byteLength - 8); tag(8, 'WAVE');
  tag(12, 'fmt '); u32(16, 16); u16(20, 1); u16(22, 1);
  u32(24, rate); u32(28, rate * 2); u16(32, 2); u16(34, 16);
  tag(36, 'data'); u32(40, count * 2);
  const peaks = new Array<number>(120).fill(0);
  let i = 0;
  for (const chunk of chunks) for (const value of chunk) {
    const v = Math.max(-1, Math.min(1, value));
    const bin = Math.floor(i * peaks.length / count);
    peaks[bin] = Math.max(peaks[bin], Math.abs(v));
    view.setInt16(44 + 2 * i++, Math.round(v * (v < 0 ? 32768 : 32767)), true);
  }
  return { blob: new Blob([buffer], { type: 'audio/wav' }), seconds: count / rate, peaks };
}

export const maxRecordingSeconds = 10;
export const supportedRecordingTypes = ['audio/webm;codecs=opus', 'audio/mp4', 'audio/ogg;codecs=opus', 'audio/webm'];

export function stopStream(stream: MediaStream | undefined | null) {
  stream?.getTracks().forEach(track => track.stop());
}

export function openRecorder(stream: MediaStream) {
  const mimeType = supportedRecordingTypes.find(type => MediaRecorder.isTypeSupported(type));
  return mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream);
}

export function recordingExtension(type: string) {
  if (type.includes('mp4')) return 'm4a';
  if (type.includes('ogg')) return 'ogg';
  if (type.includes('wav')) return 'wav';
  return 'webm';
}

export function waveform(samples: Float32Array, width = 100) {
  const stride = Math.max(1, Math.floor(samples.length / width));
  const peaks: number[] = [];
  for (let i = 0; i < samples.length && peaks.length < width; i += stride) {
    let peak = 0;
    for (let j = i; j < Math.min(i + stride, samples.length); j++) peak = Math.max(peak, Math.abs(samples[j]));
    peaks.push(peak);
  }
  return peaks;
}

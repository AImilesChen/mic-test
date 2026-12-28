'use client';

import { useEffect, useRef, useState } from 'react';
import { Field, PrimaryAction } from '@/components/Layout';
import { encodeMicWav } from '@/lib/mic-audio';
import { formatMessage, type uiStringsFor } from '@/lib/ui-strings';

type Phase = 'idle' | 'permission' | 'ready' | 'recording' | 'finalizing' | 'success' | 'error';
type Live = { stream: MediaStream; context: AudioContext; source: MediaStreamAudioSourceNode; meter: AnalyserNode; worklet: Promise<boolean> };
type Capture = {
  chunks: Float32Array[]; length: number; stop: boolean; timer: number;
  flush?: () => void; dispose?: () => void;
};
type Take = { url: string; name: string; seconds: number; peaks: number[] };
const limit = 10;
const startupTimeout = 2000;
const drainTimeout = startupTimeout + 1500;

function readyWithin(start: () => Promise<void>) {
  return new Promise<boolean>(resolve => {
    const timer = window.setTimeout(() => resolve(false), startupTimeout);
    void Promise.resolve().then(start).then(() => resolve(true), () => resolve(false))
      .finally(() => clearTimeout(timer));
  });
}

async function listInputs() {
  try {
    return (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput');
  } catch {
    return []; // Device discovery is optional.
  }
}

function Wave({ values, label }: { values: readonly number[]; label: string }) {
  return <svg className="mic-wave" viewBox="0 0 600 64" preserveAspectRatio="none" role="img" aria-label={label}>
    <path d="M0 32H600" stroke="currentColor" opacity=".32" />
    <path d={values.map((v, i) => `M${i * 600 / Math.max(1, values.length - 1)} ${32 - v * 30}v${v * 60}`).join(' ')} stroke="currentColor" strokeWidth="2" />
  </svg>;
}

export default function MicTool({ ui }: { ui: ReturnType<typeof uiStringsFor> }) {
  const [phase, setPhase] = useState<Phase>('idle');
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [selected, setSelected] = useState('default');
  const [name, setName] = useState('');
  const [wave, setWave] = useState<number[]>([]);
  const [signal, setSignal] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<{ code: string; text: string }>();
  const [take, setTake] = useState<Take>();
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [playError, setPlayError] = useState(false);
  const audio = useRef<HTMLAudioElement>(null);
  const live = useRef<Live | null>(null);
  const request = useRef(0);
  const cancelSetup = useRef<(() => void) | null>(null);
  const frame = useRef(0);
  const capture = useRef<Capture | null>(null);
  const ownedUrl = useRef('');

  function release() {
    cancelSetup.current?.();
    cancelSetup.current = null;
    cancelAnimationFrame(frame.current);
    const job = capture.current;
    capture.current = null;
    if (job) { clearTimeout(job.timer); job.dispose?.(); }
    const input = live.current;
    live.current = null;
    if (!input) return;
    input.source.disconnect();
    input.stream.getTracks().forEach(t => t.stop());
    void input.context.close().catch(() => {});
  }

  useEffect(() => () => {
    request.current++;
    release();
    if (ownedUrl.current) URL.revokeObjectURL(ownedUrl.current);
  }, []);

  function fail(code: string, text: string) { setError({ code, text }); setPhase('error'); }

  async function connect(id: string) {
    const ticket = ++request.current;
    release();
    audio.current?.pause();
    setPlaying(false);
    setSelected(id);
    setError(undefined);
    setPhase('permission');
    let stream: MediaStream | undefined;
    try {
      if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) { fail('unsupported', ui.micUnsupported); return; }
      const context = new AudioContext();
      cancelSetup.current = () => {
        stream?.getTracks().forEach(t => t.stop());
        void context.close().catch(() => {});
      };
      // Request resume in the click gesture, not after the permission prompt.
      // The permission prompt may outlast the audio startup deadline. Keep
      // the gesture-time resume handled, but only time it once input exists.
      const resume = context.resume().then(() => true, () => false);
      const open = (deviceId: string) => navigator.mediaDevices.getUserMedia({
        audio: deviceId === 'default' ? true : { deviceId: { exact: deviceId } }
      });
      try {
        stream = await open(id);
      } catch (err) {
        if (ticket !== request.current || id !== 'default' || !(err instanceof Error) || err.name !== 'NotFoundError') throw err;
        const inputs = await listInputs();
        if (ticket !== request.current || !inputs.length) throw err;
        // Before permission some browsers expose only an anonymous input.
        const available = inputs.find(d => d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications');
        stream = await open(available?.deviceId || 'default');
      }
      if (ticket !== request.current) {
        stream.getTracks().forEach(t => t.stop());
        return;
      }
      if (!await readyWithin(async () => {
        if (!await resume) throw new Error('Audio context could not resume');
      })) {
        if (ticket === request.current) fail('input_unavailable', ui.micUnavailable);
        return;
      }
      if (ticket !== request.current) return;
      const track = stream.getAudioTracks()[0];
      if (!track || track.readyState !== 'live') { fail('disconnected', ui.micEnded); return; }
      const source = context.createMediaStreamSource(stream);
      const meter = context.createAnalyser();
      meter.fftSize = 1024;
      source.connect(meter);
      const worklet = readyWithin(() => context.audioWorklet.addModule('/mic/capture.js'));
      const input = { stream, context, source, meter, worklet };
      cancelSetup.current = null;
      live.current = input;
      setName(track.label || ui.defaultMic);
      track.addEventListener('ended', () => {
        if (live.current !== input) return;
        release();
        fail('disconnected', ui.micEnded);
      });
      void listInputs().then(inputs => {
        if (live.current !== input) return;
        const choices = inputs.filter(d => d.deviceId && d.deviceId !== 'default');
        // Keep the explicit selection visible even if discovery loses it.
        const previous = devices.find(d => d.deviceId === id);
        if (previous && !choices.some(d => d.deviceId === id)) choices.push(previous);
        setDevices(choices);
      });
      const samples = new Float32Array(meter.fftSize);
      let last = -100;
      const draw = (time: number) => {
        if (live.current !== input) return;
        if (time - last >= 66) {
          last = time;
          meter.getFloatTimeDomainData(samples);
          let max = 0;
          const peaks = Array.from({ length: 96 }, (_, n) => {
            let peak = 0;
            for (let i = Math.floor(n * samples.length / 96); i < Math.floor((n + 1) * samples.length / 96); i++) peak = Math.max(peak, Math.abs(samples[i]));
            max = Math.max(max, peak);
            return Math.min(1, peak * 2);
          });
          setWave(peaks);
          setSignal(max >= .015);
        }
        frame.current = requestAnimationFrame(draw);
      };
      setWave([]);
      setSignal(false);
      frame.current = requestAnimationFrame(draw);
      setPhase('ready');
    } catch (err) {
      if (ticket !== request.current) return;
      const reason = err instanceof Error ? err.name : '';
      if (reason === 'NotAllowedError' || reason === 'SecurityError') fail('permission_denied', ui.micBlocked);
      else if (reason === 'NotFoundError' || reason === 'OverconstrainedError') fail('no_device', id === 'default' ? ui.micMissing : ui.micSelectedMissing);
      else fail('input_unavailable', id === 'default' ? ui.micUnavailable : ui.micSelectedMissing);
    } finally {
      if (ticket === request.current && cancelSetup.current) release();
    }
  }

  async function record() {
    const input = live.current;
    if (!input || capture.current) return;
    const { context, source } = input;
    const job: Capture = { chunks: [], length: 0, stop: false, timer: 0 };
    capture.current = job;
    const max = Math.round(context.sampleRate * limit);
    const active = () => capture.current === job;
    const abort = (code: string, text: string) => {
      if (!active()) return;
      release();
      fail(code, text);
    };
    function finish() {
      if (!active()) return;
      if (!job.length) { abort('no_samples', ui.micNoSamples); return; }
      release();
      try {
        const { blob, seconds, peaks } = encodeMicWav(job.chunks, context.sampleRate);
        const url = URL.createObjectURL(blob);
        if (ownedUrl.current) URL.revokeObjectURL(ownedUrl.current);
        ownedUrl.current = url;
        setTake({ url, name, seconds, peaks });
        setPlaying(false);
        setPosition(0);
        setPlayError(false);
        setPhase('success');
      } catch { fail('record_failed', ui.recordFailed); }
    }
    function append(data: Float32Array) {
      if (!active()) return;
      const buffer = data.subarray(0, max - job.length);
      if (!buffer.length) return;
      job.chunks.push(buffer);
      job.length += buffer.length;
      setElapsed(job.length / context.sampleRate);
      if (job.length >= max) finish();
    }
    function attach(node: AudioNode, dispose: () => void) {
      const mute = context.createGain();
      mute.gain.value = 0;
      let connected = false;
      job.dispose = () => {
        dispose();
        if (connected) source.disconnect(node);
        node.disconnect();
        mute.disconnect();
      };
      node.connect(mute).connect(context.destination);
      source.connect(node);
      connected = true;
    }
    function detach() {
      job.dispose?.();
      job.dispose = undefined;
      job.flush = undefined;
    }
    job.timer = window.setTimeout(() => abort(job.length ? 'record_failed' : 'no_samples', job.length ? ui.recordFailed : ui.micNoSamples), 14000);
    setElapsed(0);
    setError(undefined);
    setPhase('recording');
    const workletReady = await input.worklet;
    if (!active()) return;
    if (workletReady) {
      try {
        const node = new AudioWorkletNode(context, 'mic-capture', { channelCount: 1, channelCountMode: 'explicit' });
        const dispose = () => { node.port.onmessage = null; node.port.close(); node.onprocessorerror = null; };
        job.dispose = dispose;
        node.port.onmessage = ({ data }) => {
          if (!active()) return;
          if (data === 'flushed') finish();
          else if (data instanceof Float32Array) append(data);
        };
        node.onprocessorerror = () => abort('record_failed', ui.recordFailed);
        attach(node, dispose);
        job.flush = () => node.port.postMessage('flush');
        if (job.stop) job.flush();
        return;
      } catch { detach(); }
    }
    try {
      // Compatibility path: copy only frames delivered by the live input graph.
      const node = context.createScriptProcessor(1024, 1, 1);
      node.onaudioprocess = ({ inputBuffer }) => {
        if (!active() || !input.stream.getAudioTracks().some(track => track.readyState === 'live')) return;
        append(inputBuffer.getChannelData(0).slice());
        if (job.stop && job.length) finish();
      };
      attach(node, () => { node.onaudioprocess = null; });
      job.flush = () => { if (job.length) finish(); };
      if (job.stop) job.flush();
    } catch { abort('capture_load', ui.micLoadFailed); }
  }

  function stop() {
    const job = capture.current;
    if (!job || job.stop) return;
    job.stop = true;
    setPhase('finalizing');
    clearTimeout(job.timer);
    job.timer = window.setTimeout(() => {
      if (capture.current !== job) return;
      release();
      if (job.length) fail('record_failed', ui.recordFailed);
      else fail('no_samples', ui.micNoSamples);
    }, drainTimeout);
    try { job.flush?.(); }
    catch { release(); fail('record_failed', ui.recordFailed); }
  }

  function clear() {
    audio.current?.pause();
    if (ownedUrl.current) URL.revokeObjectURL(ownedUrl.current);
    ownedUrl.current = '';
    setTake(undefined);
    setPlaying(false);
    setPosition(0);
    setPlayError(false);
    if (phase === 'success') setPhase('idle');
  }

  const pending = phase === 'permission';
  const recording = phase === 'recording' || phase === 'finalizing';
  const showLive = phase === 'ready' || recording;
  const showTake = take && (phase === 'success' || phase === 'error');
  const action = pending ? ui.cancel : phase === 'ready' ? ui.recordMic : phase === 'recording' ? ui.stopMic : phase === 'finalizing' ? ui.finalizing : phase === 'success' ? ui.againMic : phase === 'error' ? ui.retryMic : ui.startMic;
  return <div id="tool" data-state={recording ? 'recording' : phase}>
    <section className="ss-tool mic-tool" aria-label={ui.mic} data-capability="mic-capture" data-operation="mic-capture" data-state={recording ? 'working' : phase === 'success' || phase === 'error' ? phase : 'idle'} data-error={error?.code}>
      <Field label={ui.mic} htmlFor="microphone">
        <select className="ss-field-control" id="microphone" data-tool-input="microphone" data-input="microphone" value={selected} disabled={pending || recording} onChange={e => { if (selected !== e.target.value) void connect(e.target.value); }}>
          <option value="default">{ui.defaultMic}</option>
          {devices.map((d, i) => <option key={d.deviceId} value={d.deviceId}>{d.label || formatMessage(ui.unnamedMic, { number: i + 1 })}</option>)}
        </select>
      </Field>
      {showLive && <div className="mic-signal" data-live-level>
        <p data-active-mic>{formatMessage(ui.activeMic, { name })}</p>
        <Wave values={wave} label={ui.liveWave} />
        <p data-signal>{signal ? ui.signal : ui.quiet}</p>
      </div>}
      {recording && <label className="mic-progress">{formatMessage(ui.recordingTime, { time: Math.min(limit, Math.floor(elapsed)) })}<progress max={limit} value={elapsed} /></label>}
      {showTake && <div className="mic-result" data-tool-output tabIndex={-1}>
        <h2>{ui.yourRecording}</h2>
        <p>{take.name} <span aria-hidden="true">/</span> {formatMessage(ui.timeSeconds, { time: Number(take.seconds.toFixed(1)) })}</p>
        <Wave values={take.peaks} label={ui.recordedWave} />
        <audio ref={audio} src={take.url} preload="auto" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} onTimeUpdate={e => setPosition(e.currentTarget.currentTime)} />
        <div className="ss-cluster mic-playback">
          <button type="button" className="ss-secondary" data-playback aria-pressed={playing} onClick={async () => {
            const player = audio.current;
            if (!player) return;
            setPlayError(false);
            try { if (player.paused) await player.play(); else player.pause(); }
            catch { if (audio.current === player) setPlayError(true); }
          }}>{playing ? ui.pause : ui.play}</button>
          <a href={take.url} download="mic-test.wav">{ui.save}</a>
          <button className="mic-link" type="button" onClick={clear}>{ui.clear}</button>
        </div>
        <label className="mic-seek">{ui.seek} <output>{position.toFixed(1)} / {take.seconds.toFixed(1)} s</output>
          <input type="range" min={0} max={take.seconds} step={0.01} value={Math.min(position, take.seconds)} onChange={e => { const value = Number(e.target.value); if (audio.current) audio.current.currentTime = value; setPosition(value); }} />
        </label>
        {playError && <p role="alert">{ui.playFailed}</p>}
      </div>}
      <div className="mic-action">
        {error && <p role="alert" className="mic-error">{error.text}</p>}
        {pending && <p role="status">{ui.waitingMic}</p>}
        <PrimaryAction data-tool-primary data-cta="primary" aria-busy={phase === 'finalizing' || undefined} disabled={phase === 'finalizing'} onClick={() => {
          if (pending) { request.current++; release(); setPhase(take ? 'success' : 'idle'); }
          else if (phase === 'ready') void record().catch(() => { release(); fail('record_failed', ui.recordFailed); });
          else if (phase === 'recording') stop();
          else if (phase !== 'finalizing') void connect(selected);
        }}>{action}</PrimaryAction>
        {phase === 'idle' && <p>{ui.micHint}</p>}
        {phase === 'ready' && <p>{ui.recordingLimit}</p>}
      </div>
    </section>
  </div>;
}

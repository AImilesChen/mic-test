// Test-only microphone input. Inject these bytes, not a transpiled callback.
(() => {
  const sessions = [];
  window.micTestSessions = sessions;
  const devices = navigator.mediaDevices;
  const open = devices.getUserMedia.bind(devices);
  devices.getUserMedia = async constraints => {
    if (!constraints?.audio || constraints.video) return open(constraints);
    const context = new AudioContext();
    const destination = context.createMediaStreamDestination();
    const tone = context.createOscillator();
    const gain = context.createGain();
    gain.gain.value = 0.3;
    tone.frequency.value = sessions.length ? 660 : 440;
    tone.connect(gain).connect(destination);
    tone.start();
    const track = destination.stream.getAudioTracks()[0];
    const stop = track.stop.bind(track);
    track.stop = () => {
      stop();
      if (context.state !== 'closed') {
        tone.stop();
        void context.close();
      }
    };
    sessions.push(track);
    await context.resume();
    return destination.stream;
  };
})();

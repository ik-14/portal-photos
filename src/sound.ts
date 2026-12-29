// Short original effects. The audio context is unlocked by a user gesture.
let audio: AudioContext | undefined;
let noise: AudioBuffer | undefined;
let enabled = false;

export function setSound(enable: boolean) {
  enabled = enable;
  if (!enable) {
    void audio?.suspend();
    return;
  }
  if (!window.AudioContext) return;
  audio ??= new AudioContext();
  void audio.resume();
  if (!noise) {
    noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  }
  effect("page");
}

export function effect(kind: "page" | "walk" | "portal" | "stamp" | "gull") {
  if (!enabled || !audio || !noise) return;
  const ctx = audio;
  const start = ctx.currentTime;
  const whoosh = kind === "portal";
  const duration = { page: 0.15, walk: 0.08, portal: 0.69, stamp: 0.19, gull: 0.22 }[kind];
  const source = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const volume = ctx.createGain();
  source.buffer = noise;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(kind === "stamp" ? 610 : whoosh ? 220 : 1700, start);
  filter.frequency.exponentialRampToValueAtTime(whoosh ? 2550 : 180, start + duration);
  filter.Q.value = whoosh ? 4 : 1;
  volume.gain.setValueAtTime(0, start);
  volume.gain.linearRampToValueAtTime(kind === "stamp" ? 0.55 : 0.15, start + (whoosh ? 0.21 : 0.005));
  volume.gain.exponentialRampToValueAtTime(0.001, start + duration);
  source.connect(filter).connect(volume).connect(ctx.destination);
  source.start();
  source.stop(start + duration);
  if (kind === "gull") {
    const chirp = ctx.createOscillator();
    chirp.frequency.setValueAtTime(780, start);
    chirp.frequency.exponentialRampToValueAtTime(1380, start + 0.04);
    chirp.frequency.exponentialRampToValueAtTime(550, start + duration);
    chirp.connect(volume);
    chirp.start();
    chirp.stop(start + duration);
  }
}

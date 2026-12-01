// Web Audio synth SFX only — no audio files. One master gain, one mute toggle.
// The context is created lazily and resumed from a real user gesture.
export function createAudio() {
  let ctx = null;
  let master = null;
  let muted = false;
  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch { return false; }
    return true;
  }
  function unlock() {
    if (!ensure()) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  function tone(freq, dur, type, vol, when = 0, slideTo = null) {
    if (!ensure() || muted) return;
    try {
      const t0 = ctx.currentTime + when;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(gain); gain.connect(master);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    } catch { /* a missing AudioContext never throws the game */ }
  }
  function noise(dur, vol, freq) {
    if (!ensure() || muted) return;
    try {
      const t0 = ctx.currentTime;
      const len = Math.floor(ctx.sampleRate * dur);
      const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass'; filter.frequency.value = freq;
      const gain = ctx.createGain();
      gain.gain.value = vol;
      src.connect(filter); filter.connect(gain); gain.connect(master);
      src.start(t0);
    } catch { /* silent */ }
  }
  return {
    unlock,
    plant() { tone(220, 0.12, 'triangle', 0.25); tone(330, 0.1, 'triangle', 0.2, 0.07); },
    water() { noise(0.35, 0.3, 900); tone(520, 0.2, 'sine', 0.12, 0, 300); },
    harvest() { tone(660, 0.1, 'square', 0.18); tone(880, 0.14, 'square', 0.18, 0.08); },
    coin() { tone(988, 0.1, 'sine', 0.25); tone(1319, 0.18, 'sine', 0.25, 0.09); },
    click() { tone(1200, 0.05, 'square', 0.12); },
    bee() { tone(180, 0.25, 'sawtooth', 0.06, 0, 240); },
    rain() { noise(0.6, 0.12, 500); },
    jingle() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.22, i * 0.12)); },
    fail() { tone(160, 0.4, 'sawtooth', 0.2, 0, 110); },
    toggleMute() { muted = !muted; return muted; },
    isMuted() { return muted; },
  };
}

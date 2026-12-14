// Lantern Pier — every sound is synthesized live with WebAudio: water
// lapping under the pier, the cast whoosh, reel clicks, the catch chime.
// No audio files, nothing loaded; the context wakes on the first input.

export class PierAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    this.startWater();
  }

  startWater() {
    // Filtered noise, swelling slowly: waves against the pier posts.
    const ctx = this.ctx;
    const len = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      last = (last + 0.02 * white) / 1.02;
      data[i] = last * 3.2;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    const gain = ctx.createGain();
    gain.gain.value = 0.10;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.11;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 0.045;
    lfo.connect(lfoGain).connect(gain.gain);
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
    lfo.start();
  }

  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted || !Number.isFinite(freq)) return;
    const ctx = this.ctx;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(this.master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  noiseBurst(dur, freq, vol = 0.25) {
    if (!this.ctx || this.muted) return;
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = freq;
    const gain = ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter).connect(gain).connect(this.master);
    src.start();
  }

  cast() { this.noiseBurst(0.35, 1400, 0.16); }
  splash(big = false) { this.noiseBurst(big ? 0.5 : 0.28, big ? 500 : 800, big ? 0.4 : 0.25); }
  bite() { this.tone(880, 0.12, 'triangle', 0.25, 1320); }
  hook() { this.tone(520, 0.18, 'triangle', 0.3, 980); this.noiseBurst(0.2, 900, 0.2); }
  reelClick() { this.tone(1900, 0.03, 'square', 0.05); }
  strain() { this.tone(140, 0.16, 'sawtooth', 0.08, 110); }
  snap() { this.noiseBurst(0.12, 2600, 0.35); this.tone(300, 0.3, 'triangle', 0.2, 90); }
  catchChime(stars) {
    const notes = [523, 659, 784, 1047, 1319];
    for (let i = 0; i < 2 + stars; i++) this.tone(notes[i], 0.35, 'triangle', 0.22, null, i * 0.09);
  }
  coin() { this.tone(1568, 0.12, 'square', 0.10); this.tone(2093, 0.22, 'square', 0.10, null, 0.07); }
  denied() { this.tone(196, 0.2, 'triangle', 0.18, 147); }
  dayBell() { this.tone(392, 0.9, 'sine', 0.25); this.tone(587, 0.9, 'sine', 0.14, null, 0.02); }
  // A soft pluck when the bobber first settles and the wait begins.
  settle() { this.tone(659, 0.22, 'sine', 0.12, 494); }
}

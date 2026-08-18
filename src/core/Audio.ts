/**
 * All sound is synthesised at runtime -- there are no audio files in this repo.
 *
 * The flute is the one instrument that has to sound like something, so it gets
 * a breathy additive voice rather than a plain oscillator: a slightly detuned
 * fundamental, a soft second harmonic, and filtered noise for the air.
 */

/** Bansuri-ish scale, semitone offsets from the tonic. */
const RAGA = [0, 2, 4, 7, 9, 12, 14, 16] as const;
const TONIC_HZ = 293.66; // D4

export type FluteNote = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7;

export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private level: number;

  constructor(volume: number) {
    this.level = volume;
  }

  /**
   * Browsers refuse to start an AudioContext before a gesture, so this is
   * called from the first click rather than at boot.
   */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;

    const ctx = new Ctor();
    const master = ctx.createGain();
    master.gain.value = this.muted ? 0 : this.level;
    master.connect(ctx.destination);

    this.ctx = ctx;
    this.master = master;
    this.noiseBuffer = this.buildNoise(ctx);
  }

  private buildNoise(ctx: AudioContext): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * 2);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1;
    return buffer;
  }

  get volume(): number {
    return this.level;
  }

  set volume(value: number) {
    this.level = Math.max(0, Math.min(1, value));
    if (this.master) this.master.gain.value = this.muted ? 0 : this.level;
  }

  toggleMute(): boolean {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : this.level;
    return this.muted;
  }

  /** Semitone offset -> Hz, on the scale the flute is tuned to. */
  static frequency(note: FluteNote): number {
    return TONIC_HZ * Math.pow(2, RAGA[note] / 12);
  }

  /** One flute note. `duration` is in seconds. */
  flute(note: FluteNote, duration = 0.55, gain = 0.3): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const hz = Audio.frequency(note);
    const out = ctx.createGain();

    // Breath envelope: slow enough to read as a wind instrument.
    out.gain.setValueAtTime(0.0001, now);
    out.gain.exponentialRampToValueAtTime(gain, now + 0.08);
    out.gain.setValueAtTime(gain, now + duration * 0.7);
    out.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    out.connect(master);

    const voices: OscillatorNode[] = [];
    for (const [ratio, amount, detune] of [
      [1, 1, 0],
      [1, 0.5, 6],
      [2, 0.18, 0],
      [3, 0.06, 0],
    ] as const) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = hz * ratio;
      osc.detune.value = detune;
      const g = ctx.createGain();
      g.gain.value = amount * 0.5;
      osc.connect(g).connect(out);
      voices.push(osc);
    }

    // A touch of vibrato, delayed so short notes stay clean.
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 5.2;
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(0, now);
    lfoGain.gain.linearRampToValueAtTime(hz * 0.006, now + duration * 0.5);
    lfo.connect(lfoGain);
    for (const v of voices) lfoGain.connect(v.frequency);

    // Air noise, band-passed around the note.
    if (this.noiseBuffer) {
      const air = ctx.createBufferSource();
      air.buffer = this.noiseBuffer;
      air.loop = true;
      const band = ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = hz * 2;
      band.Q.value = 1.4;
      const airGain = ctx.createGain();
      airGain.gain.value = gain * 0.09;
      air.connect(band).connect(airGain).connect(out);
      air.start(now);
      air.stop(now + duration + 0.05);
    }

    for (const v of voices) {
      v.start(now);
      v.stop(now + duration + 0.05);
    }
    lfo.start(now);
    lfo.stop(now + duration + 0.05);
  }

  /** Membrane hit -- used for footfalls, impacts and the rasa beat. */
  drum(pitch = 110, gain = 0.35, duration = 0.28): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(pitch * 1.8, now);
    osc.frequency.exponentialRampToValueAtTime(pitch, now + 0.09);

    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(g).connect(master);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Filtered noise burst -- water, fire, wind, dust. */
  whoosh(centre = 700, duration = 0.5, gain = 0.22): void {
    const ctx = this.ctx;
    const master = this.master;
    if (!ctx || !master || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(centre * 0.5, now);
    band.frequency.linearRampToValueAtTime(centre * 1.6, now + duration);
    band.Q.value = 0.9;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gain, now + duration * 0.25);
    g.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(band).connect(g).connect(master);
    src.start(now);
    src.stop(now + duration + 0.05);
  }

  /** Short ascending figure for a completed pastime. */
  fanfare(): void {
    const notes: FluteNote[] = [0, 2, 4, 5, 7];
    notes.forEach((n, i) => {
      window.setTimeout(() => this.flute(n, 0.5, 0.26), i * 130);
    });
  }

  dispose(): void {
    void this.ctx?.close();
    this.ctx = null;
    this.master = null;
  }
}

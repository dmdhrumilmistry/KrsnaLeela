// Procedural Web Audio soundscape for Vraja: soft tanpura drone,
// bansuri flute phrases (Raga Bhupali pentatonic), cowbell, and quest chimes.

const BHUPALI = [293.66, 329.63, 369.99, 440.0, 493.88, 587.33, 659.25];

export class VrajaAudio {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.started = false;
  }

  start() {
    if (this.started) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.28;
      this.master.connect(this.ctx.destination);
      this.started = true;
      this.startDrone();
    } catch {
      // Ignore blocked audio contexts silently.
    }
  }

  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.value = m ? 0 : 0.28;
  }

  startDrone() {
    if (!this.ctx) return;
    // Soft D-A tanpura fifth bed.
    for (const freq of [146.83, 220.0]) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filt = this.ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      filt.type = 'lowpass';
      filt.frequency.value = 420;
      gain.gain.value = 0.045;
      osc.connect(filt).connect(gain).connect(this.master);
      osc.start();
    }
  }

  playFlutePhrase() {
    this.start();
    if (!this.ctx || this.muted) return;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    const now = this.ctx.currentTime;
    const seq = [0, 1, 2, 3, 2, 4, 5, 3, 2, 1, 0];
    let t = now;
    for (let i = 0; i < seq.length; i++) {
      const freq = BHUPALI[seq[i]];
      const dur = i === seq.length - 1 ? 0.65 : 0.23 + (i % 3 === 0 ? 0.08 : 0);
      const osc = this.ctx.createOscillator();
      const breath = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const vib = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      breath.type = 'triangle';
      breath.frequency.setValueAtTime(5.2, t);
      vib.gain.value = 3.2;
      breath.connect(vib).connect(osc.frequency);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.16, t + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);

      osc.connect(gain).connect(this.master);
      osc.start(t);
      breath.start(t);
      osc.stop(t + dur + 0.05);
      breath.stop(t + dur + 0.05);
      t += dur * 0.88;
    }
  }

  playCowbell() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.exponentialRampToValueAtTime(587, now + 0.16);
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.25);
    osc.connect(g).connect(this.master);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playQuestChime() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [293.66, 369.99, 440.0, 587.33].forEach((freq, idx) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const t = now + idx * 0.11;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.85);
      osc.connect(g).connect(this.master);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }
}

/** Procedural Web Audio synthesizer for crisp Ludo King sound feedback */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('lk_sound_muted');
      if (saved === 'true') this.muted = true;
    } catch {
      // Ignore storage access failures
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    try {
      localStorage.setItem('lk_sound_muted', String(val));
    } catch {
      // Ignore
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    if (!this.muted) {
      this.playClick();
    }
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick(): void {
    this.playTone(620, 420, 0.06, 'triangle', 0.11);
  }

  public playDummyTap(): void {
    this.playTone(230, 170, 0.075, 'sine', 0.08);
  }

  public playDiceRoll(): void {
    const ticks = [0, 0.055, 0.11, 0.175, 0.24, 0.315, 0.39];
    ticks.forEach((delay, idx) => {
      const pitch = 290 + (idx % 3) * 95 + Math.random() * 60;
      this.playTone(pitch, pitch * 0.55, 0.038, 'square', 0.045, delay);
    });
    // Settle clack
    this.playTone(460, 210, 0.06, 'triangle', 0.11, 0.43);
  }

  public playStep(stepIndex = 0): void {
    const base = 420 + Math.min(stepIndex, 10) * 28;
    this.playTone(base, base * 1.26, 0.075, 'triangle', 0.13);
  }

  public playUnlock(): void {
    this.playTone(523.25, 523.25, 0.08, 'triangle', 0.14, 0);
    this.playTone(659.25, 659.25, 0.09, 'triangle', 0.14, 0.07);
    this.playTone(783.99, 880, 0.15, 'triangle', 0.15, 0.14);
  }

  public playSafeStar(): void {
    this.playTone(880, 880, 0.16, 'sine', 0.11, 0);
    this.playTone(1318.5, 1318.5, 0.22, 'sine', 0.08, 0.05);
  }

  public playCapture(): void {
    this.playTone(680, 180, 0.22, 'sawtooth', 0.11, 0);
    this.playTone(300, 95, 0.24, 'square', 0.09, 0.05);
    this.playTone(523.25, 659.25, 0.14, 'triangle', 0.13, 0.18);
  }

  public playHomeReached(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n, 0.18, 'triangle', 0.14, i * 0.07);
    });
  }

  public playForfeit(): void {
    this.playTone(320, 220, 0.14, 'sawtooth', 0.08, 0);
    this.playTone(230, 140, 0.2, 'sawtooth', 0.08, 0.11);
  }

  public playVictory(): void {
    const melody = [
      { f: 523.25, d: 0.14, t: 0 },
      { f: 659.25, d: 0.14, t: 0.12 },
      { f: 783.99, d: 0.14, t: 0.24 },
      { f: 1046.5, d: 0.42, t: 0.36 },
      { f: 783.99, d: 0.16, t: 0.56 },
      { f: 1046.5, d: 0.65, t: 0.7 },
    ];
    melody.forEach((m) => {
      this.playTone(m.f, m.f, m.d, 'triangle', 0.15, m.t);
      this.playTone(m.f * 0.5, m.f * 0.5, m.d, 'sine', 0.08, m.t);
    });
  }
}

export const soundEngine = new SoundEngine();

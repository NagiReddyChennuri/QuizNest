class SoundManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.muted = window.localStorage.getItem('quiznest_muted') === 'true';
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem('quiznest_muted', String(mute));
    }
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(freq: number, duration: number, type: OscillatorType, delay = 0, gainVal = 0.08) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelect() {
    this.playTone(440, 0.06, 'sine', 0, 0.04);
  }

  public playCorrect() {
    this.playTone(523.25, 0.12, 'triangle', 0, 0.09);
    this.playTone(659.25, 0.18, 'triangle', 0.08, 0.1);
  }

  public playStreak() {
    this.playTone(523.25, 0.1, 'triangle', 0, 0.08);
    this.playTone(659.25, 0.1, 'triangle', 0.07, 0.09);
    this.playTone(783.99, 0.14, 'triangle', 0.14, 0.1);
    this.playTone(1046.5, 0.24, 'triangle', 0.22, 0.1);
  }

  public playWrong() {
    this.playTone(260, 0.14, 'sawtooth', 0, 0.05);
    this.playTone(205, 0.22, 'sawtooth', 0.11, 0.05);
  }

  public playCelebrate() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.24, 'triangle', idx * 0.09, 0.09);
    });
  }
}

export const soundFX = new SoundManager();

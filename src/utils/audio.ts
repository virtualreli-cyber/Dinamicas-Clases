// Web Audio API synthesizer for TV studio sound effects — zero external files needed

class StudioAudioEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    try {
      const saved = localStorage.getItem('belen_tv_muted');
      if (saved === 'true') this.muted = true;
    } catch {
      // ignore storage errors
    }
  }

  private getContext(): AudioContext | null {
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

  public isMuted(): boolean {
    return this.muted;
  }

  public setMuted(val: boolean): void {
    this.muted = val;
    try {
      localStorage.setItem('belen_tv_muted', String(val));
    } catch {
      // ignore
    }
  }

  public toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    freqEnd?: number
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public click() {
    this.playTone(720, 0.06, 'triangle', 0.09, 0, 520);
  }

  public tick(urgent = false) {
    this.playTone(urgent ? 980 : 640, 0.055, 'square', urgent ? 0.09 : 0.05);
  }

  public correct() {
    // Bright TV show success arpeggio (C5 - E5 - G5 - C6)
    this.playTone(523.25, 0.18, 'triangle', 0.14, 0);
    this.playTone(659.25, 0.18, 'triangle', 0.14, 0.08);
    this.playTone(783.99, 0.22, 'triangle', 0.14, 0.16);
    this.playTone(1046.5, 0.42, 'sine', 0.18, 0.24);
  }

  public wrong() {
    // Classic game-show buzzer
    this.playTone(185, 0.35, 'sawtooth', 0.13, 0, 130);
    this.playTone(145, 0.42, 'sawtooth', 0.13, 0.12, 95);
  }

  public pasapalabra() {
    // Crisp neutral whoosh/skip
    this.playTone(440, 0.12, 'sine', 0.11, 0, 587);
    this.playTone(587, 0.14, 'sine', 0.1, 0.09, 493);
  }

  public wireCut() {
    // Sharp metallic snip + relief chime
    this.playTone(1400, 0.05, 'sawtooth', 0.08, 0, 420);
    this.playTone(659.25, 0.16, 'triangle', 0.12, 0.07);
    this.playTone(880, 0.22, 'triangle', 0.12, 0.14);
  }

  public boom() {
    // Filtered noise burst + deep sub drop
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const bufferSize = ctx.sampleRate * 0.7;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.18));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(90, now + 0.65);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(now);

    this.playTone(120, 0.55, 'sawtooth', 0.2, 0, 32);
  }

  public wheelTick() {
    this.playTone(950, 0.035, 'triangle', 0.08, 0, 380);
  }

  public tensionLock() {
    // "¿Respuesta definitiva?" dramatic chord pulse
    this.playTone(220, 0.55, 'sine', 0.12, 0);
    this.playTone(277.18, 0.55, 'sine', 0.08, 0.05);
    this.playTone(329.63, 0.6, 'triangle', 0.09, 0.1);
  }

  public trapdoorDrop() {
    this.playTone(380, 0.35, 'sawtooth', 0.11, 0, 75);
    this.playTone(190, 0.25, 'triangle', 0.1, 0.15, 55);
  }

  public coinMove() {
    this.playTone(1180, 0.06, 'sine', 0.07, 0, 1520);
  }

  public fanfare() {
    // Festive Christmas-TV golden fanfare
    const notes = [
      { f: 523.25, t: 0, d: 0.18 },
      { f: 659.25, t: 0.14, d: 0.18 },
      { f: 783.99, t: 0.28, d: 0.18 },
      { f: 1046.5, t: 0.44, d: 0.45 },
      { f: 783.99, t: 0.72, d: 0.16 },
      { f: 1046.5, t: 0.88, d: 0.7 },
    ];
    notes.forEach((n) => {
      this.playTone(n.f, n.d, 'triangle', 0.16, n.t);
      this.playTone(n.f * 0.5, n.d, 'sine', 0.08, n.t);
    });
  }
}

export const audio = new StudioAudioEngine();

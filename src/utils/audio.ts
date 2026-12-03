export type AmbientSoundMode = 'off' | 'breeze' | 'rain' | 'birds';

export const AMBIENT_SOUND_LABELS: Record<AmbientSoundMode, string> = {
  off: 'Silencio',
  breeze: 'Brisa suave',
  rain: 'Lluvia ligera',
  birds: 'Pájaros en parque',
};

// 12 musical frequencies (Hz) for the 12 pads of Fabuloso Fred (C4 to A5 pentatonic/diatonic scale)
export const FABULOSO_FRED_PAD_FREQUENCIES: number[] = [
  261.63, // Pad 01: C4
  293.66, // Pad 02: D4
  329.63, // Pad 03: E4
  349.23, // Pad 04: F4
  392.0,  // Pad 05: G4
  440.0,  // Pad 06: A4
  493.88, // Pad 07: B4
  523.25, // Pad 08: C5
  587.33, // Pad 09: D5
  659.25, // Pad 10: E5
  698.46, // Pad 11: F5
  783.99, // Pad 12: G5
];

/**
 * Retro 1980s Fabuloso Fred electronic tabletop game sound synthesizer using Web Audio API.
 * Zero external audio assets required.
 */
export class FabulosoFredSoundEngine {
  private audioCtx: AudioContext | null = null;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    try {
      const AudioContextClass =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioContextClass) return null;
      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
      }
      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }
      return this.audioCtx;
    } catch {
      return null;
    }
  }

  public playPadBeep(padIndex: number, durationSec = 0.08): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const freq =
        FABULOSO_FRED_PAD_FREQUENCIES[
          Math.abs(padIndex) % FABULOSO_FRED_PAD_FREQUENCIES.length
        ];

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.075, now + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.01);
    } catch {
      // Ignore audio errors if blocked by browser policy
    }
  }

  public playVictoryChime(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
    notes.forEach((freq, idx) => {
      try {
        const start = ctx.currentTime + idx * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.05, start + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.14);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.15);
      } catch {
        // Ignore audio errors
      }
    });
  }

  public playShuffleChirp(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const notes = [392.0, 523.25, 659.25];
    notes.forEach((freq, idx) => {
      try {
        const start = ctx.currentTime + idx * 0.045;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, start);

        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.linearRampToValueAtTime(0.05, start + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.07);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.08);
      } catch {
        // Ignore
      }
    });
  }

  public dispose(): void {
    if (this.audioCtx) {
      try {
        void this.audioCtx.close();
      } catch {
        // Ignore close errors
      }
      this.audioCtx = null;
    }
  }
}

/**
 * Encapsulated Web Audio API ambient sound synthesizer (Breeze, Rain, Birds)
 * with proper node and interval cleanup.
 */
export class AmbientAudioSynthesizer {
  private audioCtx: AudioContext | null = null;
  private ambientGain: GainNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private birdTimer: ReturnType<typeof setInterval> | null = null;
  private currentMode: AmbientSoundMode = 'off';
  private currentVolume = 35; // 0 - 100

  public getMode(): AmbientSoundMode {
    return this.currentMode;
  }

  public stop(): void {
    if (this.birdTimer) {
      clearInterval(this.birdTimer);
      this.birdTimer = null;
    }
    this.ambientNodes.forEach((node) => {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
      } catch {
        // Ignore already stopped source nodes
      }
      try {
        node.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    });
    this.ambientNodes = [];
  }

  private createNoiseBuffer(ctxAudio: AudioContext): AudioBuffer {
    const bufferSize = ctxAudio.sampleRate * 2;
    const buffer = ctxAudio.createBuffer(1, bufferSize, ctxAudio.sampleRate);
    const output = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.04 * white) / 1.04;
      lastOut = output[i];
      output[i] *= 2.2;
    }
    return buffer;
  }

  private playBirdChirp(): void {
    if (!this.audioCtx || !this.ambientGain || this.currentMode !== 'birds') return;
    const now = this.audioCtx.currentTime;
    const osc = this.audioCtx.createOscillator();
    const g = this.audioCtx.createGain();
    osc.type = 'sine';
    const base = 2200 + Math.random() * 900;
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.35, now + 0.08);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.17);

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(0.08, now + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    osc.connect(g);
    g.connect(this.ambientGain);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  public setSoundMode(mode: AmbientSoundMode, volume = this.currentVolume): boolean {
    this.currentMode = mode;
    this.currentVolume = volume;
    this.stop();

    if (mode === 'off') return true;

    try {
      const AudioContextClass =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioContextClass) {
        return false;
      }

      if (!this.audioCtx) {
        this.audioCtx = new AudioContextClass();
        this.ambientGain = this.audioCtx.createGain();
        this.ambientGain.connect(this.audioCtx.destination);
      }

      if (this.audioCtx.state === 'suspended') {
        void this.audioCtx.resume();
      }

      const vol = this.currentVolume / 100;
      if (this.ambientGain) {
        this.ambientGain.gain.setTargetAtTime(vol * 0.35, this.audioCtx.currentTime, 0.05);
      }

      const src = this.audioCtx.createBufferSource();
      src.buffer = this.createNoiseBuffer(this.audioCtx);
      src.loop = true;

      const filter = this.audioCtx.createBiquadFilter();
      if (mode === 'breeze') {
        filter.type = 'lowpass';
        filter.frequency.value = 420;
      } else if (mode === 'rain') {
        filter.type = 'bandpass';
        filter.frequency.value = 1100;
        filter.Q.value = 0.6;
      } else {
        filter.type = 'lowpass';
        filter.frequency.value = 320;
        this.playBirdChirp();
        this.birdTimer = setInterval(() => {
          if (Math.random() > 0.3) this.playBirdChirp();
        }, 2600);
      }

      src.connect(filter);
      if (this.ambientGain) {
        filter.connect(this.ambientGain);
      }
      src.start();
      this.ambientNodes.push(src, filter);
      return true;
    } catch {
      return false;
    }
  }

  public setVolume(volume: number): void {
    this.currentVolume = volume;
    if (this.ambientGain && this.audioCtx) {
      this.ambientGain.gain.setTargetAtTime((volume / 100) * 0.35, this.audioCtx.currentTime, 0.05);
    }
  }

  public dispose(): void {
    this.stop();
    if (this.audioCtx) {
      try {
        void this.audioCtx.close();
      } catch {
        // Ignore close errors
      }
      this.audioCtx = null;
      this.ambientGain = null;
    }
  }
}

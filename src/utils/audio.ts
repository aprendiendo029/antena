export type AmbientSoundMode = 'off' | 'breeze' | 'rain' | 'birds';

export const AMBIENT_SOUND_LABELS: Record<AmbientSoundMode, string> = {
  off: 'Silencio',
  breeze: 'Brisa suave',
  rain: 'Lluvia ligera',
  birds: 'Pájaros en parque',
};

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

"use client";

export type SoundEffectType =
  | "click"
  | "correct"
  | "wrong"
  | "pull"
  | "tick"
  | "victory"
  | "defeat"
  | "achievement";

class SoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    volume: number,
    delay = 0,
    endFreq?: number
  ) {
    const ctx = this.getContext();
    if (!ctx || volume <= 0) return;

    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);
    if (endFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);
    }

    gain.gain.setValueAtTime(Math.max(0.001, volume * 0.22), startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  play(effect: SoundEffectType, enabled: boolean, volume: number) {
    if (!enabled || volume <= 0) return;
    const v = Math.min(1, Math.max(0, volume));

    switch (effect) {
      case "click":
        this.playTone(540, 0.06, "sine", v * 0.6, 0, 680);
        break;
      case "tick":
        this.playTone(760, 0.05, "triangle", v * 0.45);
        break;
      case "pull":
        this.playTone(220, 0.14, "triangle", v * 0.7, 0, 340);
        break;
      case "correct":
        this.playTone(523.25, 0.12, "sine", v, 0);
        this.playTone(659.25, 0.14, "sine", v, 0.09);
        this.playTone(783.99, 0.2, "triangle", v, 0.18);
        break;
      case "wrong":
        this.playTone(300, 0.15, "sawtooth", v * 0.6, 0, 210);
        this.playTone(210, 0.22, "sawtooth", v * 0.55, 0.12, 165);
        break;
      case "victory":
        this.playTone(523.25, 0.14, "triangle", v, 0);
        this.playTone(659.25, 0.14, "triangle", v, 0.11);
        this.playTone(783.99, 0.16, "triangle", v, 0.22);
        this.playTone(1046.5, 0.36, "sine", v, 0.34);
        break;
      case "defeat":
        this.playTone(392, 0.16, "triangle", v * 0.75, 0);
        this.playTone(349.23, 0.18, "triangle", v * 0.75, 0.15);
        this.playTone(293.66, 0.3, "sine", v * 0.75, 0.3);
        break;
      case "achievement":
        this.playTone(587.33, 0.11, "sine", v, 0);
        this.playTone(739.99, 0.11, "sine", v, 0.09);
        this.playTone(880, 0.14, "sine", v, 0.18);
        this.playTone(1174.66, 0.3, "triangle", v, 0.28);
        break;
    }
  }
}

export const soundEngine = new SoundEngine();

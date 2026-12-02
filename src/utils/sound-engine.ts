import { SoundCue } from "@/types/contest";

export type AudioTarget = "controller" | "stage";

const STORAGE_KEY = "dtnk_audio_prefs_v1";

interface AudioPrefs {
  muted: boolean;
  volume: number;
  target: AudioTarget;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private prefs: AudioPrefs;
  private listeners = new Set<() => void>();

  constructor() {
    this.prefs = this.loadPrefs();
  }

  private loadPrefs(): AudioPrefs {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          muted: Boolean(parsed.muted),
          volume:
            typeof parsed.volume === "number"
              ? Math.max(0, Math.min(1, parsed.volume))
              : 0.75,
          target: parsed.target === "stage" ? "stage" : "controller",
        };
      }
    } catch {
      // ignore storage errors
    }
    return { muted: false, volume: 0.75, target: "controller" };
  }

  private savePrefs() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.prefs));
    } catch {
      // ignore storage errors
    }
    this.listeners.forEach((cb) => cb());
  }

  public subscribe(cb: () => void) {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  public getPrefs(): AudioPrefs {
    return { ...this.prefs };
  }

  public setMuted(muted: boolean) {
    this.prefs.muted = muted;
    this.savePrefs();
  }

  public setVolume(volume: number) {
    this.prefs.volume = Math.max(0, Math.min(1, volume));
    this.savePrefs();
  }

  public setTarget(target: AudioTarget) {
    this.prefs.target = target;
    this.savePrefs();
  }

  public isUnlocked(): boolean {
    return !!this.ctx && this.ctx.state === "running";
  }

  public async unlock(): Promise<boolean> {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    this.listeners.forEach((cb) => cb());
    return ctx.state === "running";
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    startOffset: number,
    duration: number,
    options: {
      type?: OscillatorType;
      gain?: number;
      endFreq?: number;
    } = {},
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + startOffset;
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = options.type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (options.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        options.endFreq,
        now + duration,
      );
    }

    const peak = (options.gain ?? 0.25) * this.prefs.volume;
    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), now + 0.015);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private playNoise(
    startOffset: number,
    duration: number,
    options: {
      filterFreq?: number;
      q?: number;
      gain?: number;
      fadeIn?: number;
    } = {},
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const sampleRate = ctx.sampleRate;
    const bufferSize = Math.max(1, Math.floor(sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = options.filterFreq ?? 1200;
    filter.Q.value = options.q ?? 0.9;

    const gainNode = ctx.createGain();
    const now = ctx.currentTime + startOffset;
    const peak = (options.gain ?? 0.18) * this.prefs.volume;
    const fadeIn = options.fadeIn ?? 0.04;

    gainNode.gain.setValueAtTime(0.0001, now);
    gainNode.gain.linearRampToValueAtTime(Math.max(0.001, peak), now + fadeIn);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    source.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration + 0.02);
  }

  public play(cue: SoundCue) {
    if (this.prefs.muted || this.prefs.volume <= 0.001) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (cue) {
      case "tick":
        this.playTone(880, 0, 0.055, { type: "triangle", gain: 0.18 });
        this.playTone(440, 0, 0.04, { type: "sine", gain: 0.1 });
        break;

      case "tick-urgent":
        this.playTone(1046.5, 0, 0.08, { type: "triangle", gain: 0.3 });
        this.playTone(784, 0.12, 0.08, { type: "triangle", gain: 0.22 });
        break;

      case "question-reveal":
        this.playTone(523.25, 0, 0.22, { type: "triangle", gain: 0.22 });
        this.playTone(659.25, 0.08, 0.24, { type: "triangle", gain: 0.24 });
        this.playTone(783.99, 0.16, 0.36, { type: "sine", gain: 0.28 });
        break;

      case "time-up":
        this.playTone(311.13, 0, 0.55, {
          type: "sawtooth",
          gain: 0.2,
          endFreq: 261.63,
        });
        this.playTone(233.08, 0, 0.65, {
          type: "triangle",
          gain: 0.28,
          endFreq: 196,
        });
        this.playTone(155.56, 0.05, 0.75, { type: "sine", gain: 0.28 });
        break;

      case "answer-reveal":
        this.playTone(523.25, 0, 0.4, { type: "sine", gain: 0.22 });
        this.playTone(659.25, 0.06, 0.42, { type: "sine", gain: 0.22 });
        this.playTone(783.99, 0.12, 0.48, { type: "triangle", gain: 0.24 });
        this.playTone(1046.5, 0.18, 0.55, { type: "sine", gain: 0.28 });
        break;

      case "correct":
        this.playTone(783.99, 0, 0.18, { type: "sine", gain: 0.26 });
        this.playTone(1046.5, 0.1, 0.38, { type: "triangle", gain: 0.3 });
        this.playTone(1318.5, 0.18, 0.42, { type: "sine", gain: 0.2 });
        break;

      case "wrong":
        this.playTone(293.66, 0, 0.22, {
          type: "sawtooth",
          gain: 0.16,
          endFreq: 246.94,
        });
        this.playTone(220, 0.16, 0.34, {
          type: "sawtooth",
          gain: 0.18,
          endFreq: 174.61,
        });
        break;

      case "star-open":
        [659.25, 830.61, 987.77, 1318.51, 1567.98].forEach((f, idx) => {
          this.playTone(f, idx * 0.065, 0.38, { type: "sine", gain: 0.22 });
        });
        break;

      case "scoreboard":
        [392.0, 523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
          this.playTone(f, idx * 0.075, 0.36, { type: "triangle", gain: 0.24 });
        });
        break;

      case "victory": {
        const notes: [number, number, number][] = [
          [523.25, 0.0, 0.2],
          [659.25, 0.14, 0.2],
          [783.99, 0.28, 0.2],
          [1046.5, 0.44, 0.55],
          [880.0, 0.72, 0.22],
          [987.77, 0.9, 0.22],
          [1046.5, 1.08, 0.9],
          [523.25, 1.08, 0.9],
          [783.99, 1.08, 0.9],
        ];
        notes.forEach(([f, offset, dur]) => {
          this.playTone(f, offset, dur, { type: "triangle", gain: 0.24 });
        });
        break;
      }

      case "drumroll": {
        for (let i = 0; i < 18; i++) {
          const t = i * 0.065;
          const intensity = 0.08 + (i / 18) * 0.2;
          this.playNoise(t, 0.055, {
            filterFreq: 750 + i * 35,
            q: 1.4,
            gain: intensity,
            fadeIn: 0.008,
          });
        }
        // Final cymbal/hit
        this.playNoise(1.2, 0.75, {
          filterFreq: 3200,
          q: 0.5,
          gain: 0.24,
          fadeIn: 0.01,
        });
        this.playTone(130.81, 1.2, 0.45, { type: "triangle", gain: 0.28 });
        break;
      }

      case "applause": {
        for (let i = 0; i < 10; i++) {
          this.playNoise(i * 0.14, 0.45, {
            filterFreq: 1400 + (i % 3) * 350,
            q: 0.7,
            gain: 0.14,
            fadeIn: 0.08,
          });
        }
        break;
      }
    }
  }
}

export const soundEngine = new SoundEngine();

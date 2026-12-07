/**
 * Ambient Khao Yai highland breeze and gentle lake water soundscape
 * synthesized purely via the Web Audio API with smooth gain ducking.
 */
class HighlandAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private running = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.0001, ctx.currentTime);
      master.connect(ctx.destination);

      // Pink-ish noise buffer (4 seconds looping) for soft highland air & distant water
      const sampleRate = ctx.sampleRate;
      const length = sampleRate * 4;
      const buffer = ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      let b0 = 0;
      let b1 = 0;
      let b2 = 0;
      for (let i = 0; i < length; i += 1) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99765 * b0 + white * 0.099046;
        b1 = 0.963 * b1 + white * 0.2965164;
        b2 = 0.57 * b2 + white * 1.0526913;
        data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.04;
      }

      // Layer 1: Highland valley breeze (bandpass ~340Hz with gentle LFO sway)
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = buffer;
      windSrc.loop = true;

      const windFilter = ctx.createBiquadFilter();
      windFilter.type = "bandpass";
      windFilter.frequency.setValueAtTime(340, ctx.currentTime);
      windFilter.Q.setValueAtTime(1.4, ctx.currentTime);

      const windLfo = ctx.createOscillator();
      windLfo.frequency.setValueAtTime(0.09, ctx.currentTime);
      const windLfoGain = ctx.createGain();
      windLfoGain.gain.setValueAtTime(120, ctx.currentTime);
      windLfo.connect(windLfoGain).connect(windFilter.frequency);

      const windGain = ctx.createGain();
      windGain.gain.setValueAtTime(0.55, ctx.currentTime);
      windSrc.connect(windFilter).connect(windGain).connect(master);

      // Layer 2: Soft lake surface whisper (high-shelf gentle shimmer ~1100Hz)
      const waterSrc = ctx.createBufferSource();
      waterSrc.buffer = buffer;
      waterSrc.loop = true;
      waterSrc.playbackRate.setValueAtTime(0.82, ctx.currentTime);

      const waterFilter = ctx.createBiquadFilter();
      waterFilter.type = "bandpass";
      waterFilter.frequency.setValueAtTime(1150, ctx.currentTime);
      waterFilter.Q.setValueAtTime(2.6, ctx.currentTime);

      const waterGain = ctx.createGain();
      waterGain.gain.setValueAtTime(0.18, ctx.currentTime);
      waterSrc.connect(waterFilter).connect(waterGain).connect(master);

      windSrc.start();
      waterSrc.start();
      windLfo.start();

      this.ctx = ctx;
      this.masterGain = master;
      this.running = true;
    }

    return this.ctx;
  }

  public setActive(active: boolean): void {
    if (!active) {
      if (!this.ctx || !this.masterGain) return;
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.25);
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.24, now, 0.45);
  }

  public dispose(): void {
    if (!this.running || !this.ctx) return;
    const ctx = this.ctx;
    this.ctx = null;
    this.masterGain = null;
    this.running = false;
    ctx.close().catch(() => {});
  }
}

export const highlandAudio = new HighlandAudioEngine();

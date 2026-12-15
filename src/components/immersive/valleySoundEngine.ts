// Optional Web Audio API Khao Yai morning nature soundscape (OFF by default)
// Features: soft valley wind, gentle harmonic drone, organic morning birdsong chirps,
// and a delicate tactile acoustic click/chime on chapter transitions.
export class ValleySoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private birdTimer: number | null = null;

  public start(): void {
    if (typeof window === "undefined" || this.isPlaying) return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      const master = this.ctx.createGain();
      master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      master.connect(this.ctx.destination);
      this.masterGain = master;

      // Soft filtered Khao Yai morning breeze
      const bufferSize = this.ctx.sampleRate * 4;
      const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.028;
        b6 = white * 0.115926;
      }

      const noise = this.ctx.createBufferSource();
      noise.buffer = noiseBuffer;
      noise.loop = true;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(280, this.ctx.currentTime);
      filter.Q.setValueAtTime(0.65, this.ctx.currentTime);

      const lfo = this.ctx.createOscillator();
      lfo.type = "sine";
      lfo.frequency.setValueAtTime(0.07, this.ctx.currentTime);
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.setValueAtTime(95, this.ctx.currentTime);
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);

      const windGain = this.ctx.createGain();
      windGain.gain.setValueAtTime(0.3, this.ctx.currentTime);

      noise.connect(filter);
      filter.connect(windGain);
      windGain.connect(master);

      // Warm quiet harmonic pad (A3 + E4)
      const osc1 = this.ctx.createOscillator();
      osc1.type = "sine";
      osc1.frequency.setValueAtTime(220, this.ctx.currentTime);
      const osc2 = this.ctx.createOscillator();
      osc2.type = "sine";
      osc2.frequency.setValueAtTime(329.63, this.ctx.currentTime);
      const padGain = this.ctx.createGain();
      padGain.gain.setValueAtTime(0.014, this.ctx.currentTime);

      osc1.connect(padGain);
      osc2.connect(padGain);
      padGain.connect(master);

      noise.start();
      lfo.start();
      osc1.start();
      osc2.start();
    }

    if (this.ctx.state === "suspended") {
      void this.ctx.resume();
    }
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(0.55, this.ctx.currentTime + 1.2);
    }
    this.isPlaying = true;
    this.scheduleNextBirdChirp();
  }

  /** Soft tactile acoustic click-chime when transitioning between chapters */
  public playChapterChime(): void {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;

    // Delicate wooden/ceramic tactile click
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(660, now);
    osc.frequency.exponentialRampToValueAtTime(440, now + 0.09);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(0.06, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(env);
    env.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  private scheduleNextBirdChirp(): void {
    if (!this.isPlaying) return;
    const delayMs = 2800 + Math.random() * 4200;
    this.birdTimer = window.setTimeout(() => {
      if (!this.isPlaying) return;
      this.playMorningBirdNote();
      this.scheduleNextBirdChirp();
    }, delayMs);
  }

  /** Gentle Khao Yai morning birdsong phrase (soft flute-like sine sweep) */
  private playMorningBirdNote(): void {
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    const now = this.ctx.currentTime;
    const notes = 2 + Math.floor(Math.random() * 2);
    const baseFreq = 2100 + Math.random() * 750;

    for (let i = 0; i < notes; i++) {
      const start = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = "sine";
      const f0 = baseFreq + i * 240;
      const f1 = f0 * (1.12 + Math.random() * 0.08);
      osc.frequency.setValueAtTime(f0, start);
      osc.frequency.exponentialRampToValueAtTime(f1, start + 0.06);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.96, start + 0.12);

      env.gain.setValueAtTime(0.0001, start);
      env.gain.linearRampToValueAtTime(0.028, start + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, start + 0.13);

      osc.connect(env);
      env.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.14);
    }
  }

  public stop(): void {
    if (this.birdTimer !== null) {
      window.clearTimeout(this.birdTimer);
      this.birdTimer = null;
    }
    if (!this.ctx || !this.masterGain || !this.isPlaying) return;
    this.masterGain.gain.cancelScheduledValues(this.ctx.currentTime);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, this.ctx.currentTime + 0.5);
    this.isPlaying = false;
  }

  public dispose(): void {
    this.stop();
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
      this.masterGain = null;
    }
  }
}

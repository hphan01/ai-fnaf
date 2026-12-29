/**
 * Procedural Web Audio API horror soundscape for Five Nights in the Bearsuit.
 * Unlocks cleanly on first user interaction; zero external audio dependencies.
 */
export class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private lightHumGain: GainNode | null = null;
  private muted = false;
  private ambientStarted = false;
  private musicBoxTimer: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.7;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.0);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.ambientStarted && this.ctx && this.masterGain) {
      this.startAmbientLoop();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.7, this.ctx.currentTime, 0.04);
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  private createNoiseBuffer(ctx: AudioContext, durationSec: number): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * durationSec);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private startAmbientLoop(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    this.ambientStarted = true;

    const ambientGain = this.ctx.createGain();
    ambientGain.gain.value = 0;
    ambientGain.connect(this.masterGain);
    this.ambientGain = ambientGain;

    // Low eerie security office desk fan hum
    const fanSource = this.ctx.createBufferSource();
    fanSource.buffer = this.noiseBuffer;
    fanSource.loop = true;

    const fanFilter = this.ctx.createBiquadFilter();
    fanFilter.type = 'lowpass';
    fanFilter.frequency.value = 210;

    const fanGain = this.ctx.createGain();
    fanGain.gain.value = 0.22;

    fanSource.connect(fanFilter);
    fanFilter.connect(fanGain);
    fanGain.connect(ambientGain);
    fanSource.start();

    // Subtle deep metallic horror drone
    const droneOsc = this.ctx.createOscillator();
    droneOsc.type = 'sawtooth';
    droneOsc.frequency.value = 46;

    const droneFilter = this.ctx.createBiquadFilter();
    droneFilter.type = 'lowpass';
    droneFilter.frequency.value = 95;

    const droneGain = this.ctx.createGain();
    droneGain.gain.value = 0.14;

    droneOsc.connect(droneFilter);
    droneFilter.connect(droneGain);
    droneGain.connect(ambientGain);
    droneOsc.start();

    // Hallway fluorescent buzz channel (toggled when lights shine)
    const lightGain = this.ctx.createGain();
    lightGain.gain.value = 0;
    lightGain.connect(this.masterGain);
    this.lightHumGain = lightGain;

    const buzz = this.ctx.createOscillator();
    buzz.type = 'sawtooth';
    buzz.frequency.value = 120;
    const buzzFilter = this.ctx.createBiquadFilter();
    buzzFilter.type = 'bandpass';
    buzzFilter.frequency.value = 480;
    buzzFilter.Q.value = 2.5;
    buzz.connect(buzzFilter);
    buzzFilter.connect(lightGain);
    buzz.start();
  }

  public setOfficeAmbient(active: boolean, intensity = 1): void {
    if (!this.ambientGain || !this.ctx) return;
    this.ambientGain.gain.setTargetAtTime(active ? 0.32 * intensity : 0, this.ctx.currentTime, 0.2);
  }

  public setLightBuzz(active: boolean): void {
    if (!this.lightHumGain || !this.ctx) return;
    this.lightHumGain.gain.setTargetAtTime(active ? 0.12 : 0, this.ctx.currentTime, 0.03);
  }

  public playDoorSlam(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    // Metallic crash burst
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(140, t + 0.24);
    filter.Q.value = 1.4;

    const nGain = this.ctx.createGain();
    nGain.gain.setValueAtTime(0.65, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(this.masterGain);
    noise.start(t);
    noise.stop(t + 0.3);

    // Sub hydraulic thump
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, t);
    osc.frequency.exponentialRampToValueAtTime(34, t + 0.22);

    const oGain = this.ctx.createGain();
    oGain.gain.setValueAtTime(0.8, t);
    oGain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);

    osc.connect(oGain);
    oGain.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.26);
  }

  public playButtonError(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(125, t);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  public playCamFlip(opening: boolean): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(opening ? 220 : 480, t);
    osc.frequency.exponentialRampToValueAtTime(opening ? 520 : 190, t + 0.11);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.13);

    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.14);

    // Quick CRT hiss
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'highpass';
    f.frequency.value = 1800;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.15, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.masterGain);
    n.start(t);
    n.stop(t + 0.13);
  }

  public playCamSwitch(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 2400;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    n.connect(f);
    f.connect(g);
    g.connect(this.masterGain);
    n.start(t);
    n.stop(t + 0.09);
  }

  /** Classic eerie sharp chord stinger when shining light reveals bear in doorway */
  public playDoorScareStinger(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const freqs = [220, 233.08, 311.13, 622.25]; // Dissonant minor/tritone cluster
    freqs.forEach((freq) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2200, t);
      filter.frequency.exponentialRampToValueAtTime(260, t + 0.9);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.15);
    });
  }

  public playCreepyLaugh(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    [0, 0.22, 0.44].forEach((offset, i) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(165 - i * 16, t + offset);
      osc.frequency.exponentialRampToValueAtTime(92 - i * 10, t + offset + 0.16);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = 340;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.18);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t + offset);
      osc.stop(t + offset + 0.19);
    });
  }

  public playFootsteps(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    [0, 0.24, 0.46, 0.66].forEach((offset, idx) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(95, t + offset);
      osc.frequency.exponentialRampToValueAtTime(32, t + offset + 0.12);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.18 + idx * 0.08, t + offset);
      g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.14);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t + offset);
      osc.stop(t + offset + 0.15);
    });
  }

  public playDoorBang(): void {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;
    [0, 0.22, 0.42].forEach((offset) => {
      if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
      const n = this.ctx.createBufferSource();
      n.buffer = this.noiseBuffer;
      const f = this.ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.value = 420;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.85, t + offset);
      ng.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.16);
      n.connect(f);
      f.connect(ng);
      ng.connect(this.masterGain);
      n.start(t + offset);
      n.stop(t + offset + 0.18);
    });
  }

  public playNoseHonk(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, t);
    osc.frequency.exponentialRampToValueAtTime(860, t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.14);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.28, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.17);
  }

  public playKitchenClatter(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(640 + Math.random() * 280, t);
    osc.frequency.exponentialRampToValueAtTime(220, t + 0.12);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 0.18);
  }

  public playPowerDown(): void {
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(300, t);
    osc.frequency.exponentialRampToValueAtTime(28, t + 2.4);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, t);
    filter.frequency.exponentialRampToValueAtTime(80, t + 2.4);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 2.6);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(t);
    osc.stop(t + 2.7);
  }

  public startMusicBox(): void {
    this.stopMusicBox();
    // Haunting minor-tinged music box melody inspired by classic pizzeria outage lullaby
    const notes = [392, 330, 392, 440, 392, 330, 294, 330, 392, 440, 494, 392];
    let step = 0;
    const playNote = () => {
      if (!this.ctx || !this.masterGain) return;
      const t = this.ctx.currentTime;
      const freq = notes[step % notes.length];
      step += 1;

      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * 1.5, t);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.16, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.48);
    };

    playNote();
    this.musicBoxTimer = window.setInterval(playNote, 480);
  }

  public stopMusicBox(): void {
    if (this.musicBoxTimer !== null) {
      window.clearInterval(this.musicBoxTimer);
      this.musicBoxTimer = null;
    }
  }

  public playJumpscare(): void {
    this.stopMusicBox();
    this.setOfficeAmbient(false);
    this.setLightBuzz(false);
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const t = this.ctx.currentTime;

    // Piercing distorted multi-oscillator screech
    [410, 580, 910, 1280].forEach((base, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(base, t);
      osc.frequency.linearRampToValueAtTime(base * 1.28, t + 0.14);
      osc.frequency.linearRampToValueAtTime(base * 0.72, t + 0.85);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.24, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.05);

      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 1.1);
    });

    // Harsh white noise shriek blast
    const n = this.ctx.createBufferSource();
    n.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1700;
    f.Q.value = 0.8;
    const ng = this.ctx.createGain();
    ng.gain.setValueAtTime(0.55, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
    n.connect(f);
    f.connect(ng);
    ng.connect(this.masterGain);
    n.start(t);
    n.stop(t + 1.4);

    // Deep guttural snarling demonic growl underneath the jumpscare shriek
    const growl = this.ctx.createOscillator();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(84, t);
    growl.frequency.exponentialRampToValueAtTime(52, t + 1.45);

    const growlLfo = this.ctx.createOscillator();
    growlLfo.type = 'square';
    growlLfo.frequency.value = 26;
    const lfoGain = this.ctx.createGain();
    lfoGain.gain.value = 22;
    growlLfo.connect(lfoGain);
    lfoGain.connect(growl.frequency);

    const growlFilter = this.ctx.createBiquadFilter();
    growlFilter.type = 'lowpass';
    growlFilter.frequency.setValueAtTime(560, t);
    growlFilter.frequency.exponentialRampToValueAtTime(190, t + 1.45);

    const gGain = this.ctx.createGain();
    gGain.gain.setValueAtTime(0.58, t);
    gGain.gain.exponentialRampToValueAtTime(0.001, t + 1.5);

    growl.connect(growlFilter);
    growlFilter.connect(gGain);
    gGain.connect(this.masterGain);
    growl.start(t);
    growlLfo.start(t);
    growl.stop(t + 1.55);
    growlLfo.stop(t + 1.55);
  }

  public playVictoryChime(): void {
    this.stopMusicBox();
    this.setOfficeAmbient(false);
    this.setLightBuzz(false);
    if (!this.ctx || !this.masterGain) return;
    const t = this.ctx.currentTime;
    const bells = [523.25, 415.3, 466.16, 311.13, 311.13, 466.16, 523.25, 415.3];
    bells.forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const start = t + i * 0.42;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, start);
      g.gain.exponentialRampToValueAtTime(0.001, start + 0.65);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(start);
      osc.stop(start + 0.7);
    });
  }
}

export const soundEngine = new SoundEngine();

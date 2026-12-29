/**
 * Procedural Web Audio API horror soundscape for Five Nights of Dustin.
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
  private screamDistortionCurve: Float32Array<ArrayBuffer> | null = null;

  public unlock(): void {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.75;
      this.masterGain.connect(this.ctx.destination);
      this.noiseBuffer = this.createNoiseBuffer(this.ctx, 2.2);
      this.screamDistortionCurve = this.createClipCurve(42);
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

  private createClipCurve(drive: number): Float32Array<ArrayBuffer> {
    const samples = 2048;
    const buffer = new ArrayBuffer(samples * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(buffer);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      // Asymmetric fuzz + hard clipping for raw blown-speaker horror scream texture
      const biased = x + 0.08 * x * x;
      curve[i] = Math.tanh(biased * drive);
    }
    return curve;
  }

  public playJumpscare(who: 'dustin' | 'stalker' | 'chicken' | 'watcher' | 'golden' | 'outage' = 'dustin'): void {
    this.stopMusicBox();
    this.setOfficeAmbient(false);
    this.setLightBuzz(false);
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const ctx = this.ctx;
    const t = ctx.currentTime;

    // Slight pitch & grit tuning per animatronic while preserving the unmistakable classic FNaF shock scream
    const pitchScale =
      who === 'watcher'
        ? 1.12
        : who === 'chicken'
        ? 1.07
        : who === 'stalker'
        ? 1.03
        : who === 'golden'
        ? 0.92
        : who === 'outage'
        ? 0.95
        : 1.0;

    // Brickwall safety limiter so the shock scream hits maximally loud without digital harshness on output
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.setValueAtTime(-10, t);
    limiter.knee.setValueAtTime(4, t);
    limiter.ratio.setValueAtTime(16, t);
    limiter.attack.setValueAtTime(0.001, t);
    limiter.release.setValueAtTime(0.14, t);

    const screamBus = ctx.createGain();
    screamBus.gain.setValueAtTime(1.45, t);
    screamBus.gain.setValueAtTime(1.38, t + 0.85);
    screamBus.gain.exponentialRampToValueAtTime(0.001, t + 1.68);

    const screamShaper = ctx.createWaveShaper();
    screamShaper.curve = this.screamDistortionCurve ?? this.createClipCurve(42);
    screamShaper.oversample = '2x';

    // Broken-speaker mechanical shudder LFO (~29 Hz amplitude stutter characteristic of classic FNaF scream)
    const tremoloGain = ctx.createGain();
    tremoloGain.gain.setValueAtTime(0.84, t);
    const tremoloLfo = ctx.createOscillator();
    tremoloLfo.type = 'sawtooth';
    tremoloLfo.frequency.setValueAtTime(29, t);
    tremoloLfo.frequency.linearRampToValueAtTime(21, t + 1.45);
    const tremoloDepth = ctx.createGain();
    tremoloDepth.gain.value = 0.24;
    tremoloLfo.connect(tremoloDepth);
    tremoloDepth.connect(tremoloGain.gain);
    tremoloLfo.start(t);
    tremoloLfo.stop(t + 1.7);

    screamShaper.connect(tremoloGain);
    tremoloGain.connect(screamBus);
    screamBus.connect(limiter);
    limiter.connect(this.masterGain);

    // 1. Explosive impact slam + sub chest-punch at t=0 for immediate jump-factor
    const slamOsc = ctx.createOscillator();
    slamOsc.type = 'triangle';
    slamOsc.frequency.setValueAtTime(185, t);
    slamOsc.frequency.exponentialRampToValueAtTime(38, t + 0.24);
    const slamGain = ctx.createGain();
    slamGain.gain.setValueAtTime(1.3, t);
    slamGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    slamOsc.connect(slamGain);
    slamGain.connect(limiter);
    slamOsc.start(t);
    slamOsc.stop(t + 0.3);

    // 2. Dual FM-ripped vocal cord shriek feeding three open-mouth scream formants (F1/F2/F3)
    const vocalSource = ctx.createGain();
    vocalSource.gain.value = 0.9;

    const screamCarriers = [
      { base: 510 * pitchScale, peak: 690 * pitchScale, end: 430 * pitchScale, type: 'sawtooth' as OscillatorType, gain: 0.65 },
      { base: 765 * pitchScale, peak: 1020 * pitchScale, end: 640 * pitchScale, type: 'sawtooth' as OscillatorType, gain: 0.55 },
      { base: 1140 * pitchScale, peak: 1490 * pitchScale, end: 980 * pitchScale, type: 'square' as OscillatorType, gain: 0.38 },
    ];

    // Harsh FM throat-rip modulator (makes sawtooths sound like a torn, screaming vocal tract + metal servo)
    const fmMod = ctx.createOscillator();
    fmMod.type = 'sawtooth';
    fmMod.frequency.setValueAtTime(98 * pitchScale, t);
    fmMod.frequency.linearRampToValueAtTime(134 * pitchScale, t + 0.16);
    fmMod.frequency.linearRampToValueAtTime(64 * pitchScale, t + 1.5);
    const fmIndex = ctx.createGain();
    fmIndex.gain.setValueAtTime(240, t);
    fmIndex.gain.linearRampToValueAtTime(110, t + 1.5);
    fmMod.connect(fmIndex);
    fmMod.start(t);
    fmMod.stop(t + 1.65);

    screamCarriers.forEach((c) => {
      const osc = ctx.createOscillator();
      osc.type = c.type;
      osc.frequency.setValueAtTime(c.base, t);
      osc.frequency.exponentialRampToValueAtTime(c.peak, t + 0.085);
      osc.frequency.linearRampToValueAtTime(c.peak * 0.93, t + 0.42);
      osc.frequency.exponentialRampToValueAtTime(c.end, t + 1.55);
      fmIndex.connect(osc.frequency);

      const cg = ctx.createGain();
      cg.gain.setValueAtTime(c.gain, t);
      cg.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      osc.connect(cg);
      cg.connect(vocalSource);
      osc.start(t);
      osc.stop(t + 1.65);
    });

    // Open-mouth "AAAHHH" scream formant resonators routed into the heavy clipping shaper
    const formants = [
      { freqStart: 860, freqEnd: 680, Q: 3.4, gain: 1.1 },
      { freqStart: 1850, freqEnd: 1520, Q: 4.2, gain: 1.25 },
      { freqStart: 3150, freqEnd: 2450, Q: 3.8, gain: 0.95 },
    ];
    formants.forEach((fm) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(fm.freqStart * pitchScale, t);
      bp.frequency.exponentialRampToValueAtTime(fm.freqEnd * pitchScale, t + 1.45);
      bp.Q.value = fm.Q;

      const fg = ctx.createGain();
      fg.gain.value = fm.gain;
      vocalSource.connect(bp);
      bp.connect(fg);
      fg.connect(screamShaper);
    });

    // 3. Intermodulated high-frequency robotic static screech (routed INTO screamShaper so noise + voice crunch together)
    const staticNoise = ctx.createBufferSource();
    staticNoise.buffer = this.noiseBuffer;
    const staticFilter = ctx.createBiquadFilter();
    staticFilter.type = 'bandpass';
    staticFilter.frequency.setValueAtTime(2600, t);
    staticFilter.frequency.exponentialRampToValueAtTime(1450, t + 1.45);
    staticFilter.Q.value = 0.9;
    const staticGain = ctx.createGain();
    staticGain.gain.setValueAtTime(1.15, t);
    staticGain.gain.setValueAtTime(0.85, t + 0.7);
    staticGain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);

    staticNoise.connect(staticFilter);
    staticFilter.connect(staticGain);
    staticGain.connect(screamShaper);
    staticNoise.start(t);
    staticNoise.stop(t + 1.6);

    // 4. Piercing high robotic shriek whistle peak (~2.1kHz-3.2kHz metallic shriek)
    const whistle = ctx.createOscillator();
    whistle.type = 'sawtooth';
    whistle.frequency.setValueAtTime(1950 * pitchScale, t);
    whistle.frequency.exponentialRampToValueAtTime(2720 * pitchScale, t + 0.09);
    whistle.frequency.exponentialRampToValueAtTime(1480 * pitchScale, t + 1.3);
    fmIndex.connect(whistle.frequency);

    const whistleFilter = ctx.createBiquadFilter();
    whistleFilter.type = 'bandpass';
    whistleFilter.frequency.value = 2450;
    whistleFilter.Q.value = 2.2;

    const whistleGain = ctx.createGain();
    whistleGain.gain.setValueAtTime(0.45, t);
    whistleGain.gain.exponentialRampToValueAtTime(0.001, t + 1.35);

    whistle.connect(whistleFilter);
    whistleFilter.connect(whistleGain);
    whistleGain.connect(screamShaper);
    whistle.start(t);
    whistle.stop(t + 1.4);

    // 5. Guttural snarl / demonic low growl underneath (fits the drooling fanged boy inside the suit)
    const growl = ctx.createOscillator();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(102 * pitchScale, t);
    growl.frequency.exponentialRampToValueAtTime(58 * pitchScale, t + 1.5);

    const growlLfo = ctx.createOscillator();
    growlLfo.type = 'square';
    growlLfo.frequency.value = 34;
    const growlLfoGain = ctx.createGain();
    growlLfoGain.gain.value = 28;
    growlLfo.connect(growlLfoGain);
    growlLfoGain.connect(growl.frequency);

    const growlFilter = ctx.createBiquadFilter();
    growlFilter.type = 'lowpass';
    growlFilter.frequency.setValueAtTime(680, t);
    growlFilter.frequency.exponentialRampToValueAtTime(210, t + 1.5);

    const growlGain = ctx.createGain();
    growlGain.gain.setValueAtTime(0.75, t);
    growlGain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);

    growl.connect(growlFilter);
    growlFilter.connect(growlGain);
    growlGain.connect(limiter);
    growl.start(t);
    growlLfo.start(t);
    growl.stop(t + 1.6);
    growlLfo.stop(t + 1.6);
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

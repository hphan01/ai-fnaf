import { CreepyThemePlayer, type ThemeMode } from './creepyTheme';
import type { AnimatronicId } from './types';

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
  private themePlayer = new CreepyThemePlayer();
  private desiredThemeMode: ThemeMode = 'off';
  private desiredThemeTension = 1;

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
      this.ctx.addEventListener('statechange', () => {
        if (this.ctx?.state === 'running' && this.desiredThemeMode !== 'off') {
          this.themePlayer.resyncOnResume();
        }
      });
    }
    if (!this.ambientStarted && this.ctx && this.masterGain) {
      this.startAmbientLoop();
    }
    if (this.ctx && this.masterGain) {
      this.themePlayer.attach(this.ctx, this.masterGain);
      if (this.desiredThemeMode !== 'off') {
        this.themePlayer.setMode(this.desiredThemeMode, this.desiredThemeTension);
      }
    }
    if (this.ctx.state === 'suspended') {
      this.ctx
        .resume()
        .then(() => {
          if (this.ctx?.state === 'running' && this.desiredThemeMode !== 'off') {
            this.themePlayer.resyncOnResume();
          }
        })
        .catch(() => {});
    }
  }

  public isRunning(): boolean {
    return this.ctx?.state === 'running';
  }

  public setThemeMusic(mode: ThemeMode, tension = 1): void {
    this.desiredThemeMode = mode;
    this.desiredThemeTension = tension;
    this.themePlayer.setMode(mode, tension);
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
    this.desiredThemeMode = 'off';
    this.themePlayer.setMode('off');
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
    const ab = new ArrayBuffer(2048 * Float32Array.BYTES_PER_ELEMENT);
    const curve = new Float32Array(ab);
    for (let i = 0; i < 2048; i++) {
      const x = (i * 2) / 2048 - 1;
      const y = x + 0.08 * x * x;
      curve[i] = Math.tanh(y * drive);
    }
    return curve;
  }

  public playJumpscare(who: AnimatronicId | 'outage' = 'dustin'): void {
    this.desiredThemeMode = 'off';
    this.themePlayer.stopImmediate();
    this.stopMusicBox();
    this.setOfficeAmbient(false);
    this.setLightBuzz(false);
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const pitch =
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
        : 1;

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-10, t);
    comp.knee.setValueAtTime(4, t);
    comp.ratio.setValueAtTime(16, t);
    comp.attack.setValueAtTime(0.001, t);
    comp.release.setValueAtTime(0.14, t);

    const masterScreamGain = ctx.createGain();
    masterScreamGain.gain.setValueAtTime(1.45, t);
    masterScreamGain.gain.setValueAtTime(1.38, t + 0.85);
    masterScreamGain.gain.exponentialRampToValueAtTime(0.001, t + 1.68);

    const shaper = ctx.createWaveShaper();
    shaper.curve = this.screamDistortionCurve ?? this.createClipCurve(42);
    shaper.oversample = '2x';

    const amGain = ctx.createGain();
    amGain.gain.setValueAtTime(0.84, t);
    const amOsc = ctx.createOscillator();
    amOsc.type = 'sawtooth';
    amOsc.frequency.setValueAtTime(29, t);
    amOsc.frequency.linearRampToValueAtTime(21, t + 1.45);
    const amDepth = ctx.createGain();
    amDepth.gain.value = 0.24;
    amOsc.connect(amDepth);
    amDepth.connect(amGain.gain);
    amOsc.start(t);
    amOsc.stop(t + 1.7);

    shaper.connect(amGain);
    amGain.connect(masterScreamGain);
    masterScreamGain.connect(comp);
    comp.connect(this.masterGain);

    const slamOsc = ctx.createOscillator();
    slamOsc.type = 'triangle';
    slamOsc.frequency.setValueAtTime(185, t);
    slamOsc.frequency.exponentialRampToValueAtTime(38, t + 0.24);
    const slamGain = ctx.createGain();
    slamGain.gain.setValueAtTime(1.3, t);
    slamGain.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    slamOsc.connect(slamGain);
    slamGain.connect(comp);
    slamOsc.start(t);
    slamOsc.stop(t + 0.3);

    const voiceMix = ctx.createGain();
    voiceMix.gain.value = 0.9;

    const voices: Array<{
      base: number;
      peak: number;
      end: number;
      type: OscillatorType;
      gain: number;
    }> = [
      { base: 510 * pitch, peak: 690 * pitch, end: 430 * pitch, type: 'sawtooth', gain: 0.65 },
      { base: 765 * pitch, peak: 1020 * pitch, end: 640 * pitch, type: 'sawtooth', gain: 0.55 },
      { base: 1140 * pitch, peak: 1490 * pitch, end: 980 * pitch, type: 'square', gain: 0.38 },
    ];

    const fmOsc = ctx.createOscillator();
    fmOsc.type = 'sawtooth';
    fmOsc.frequency.setValueAtTime(98 * pitch, t);
    fmOsc.frequency.linearRampToValueAtTime(134 * pitch, t + 0.16);
    fmOsc.frequency.linearRampToValueAtTime(64 * pitch, t + 1.5);
    const fmDepth = ctx.createGain();
    fmDepth.gain.setValueAtTime(240, t);
    fmDepth.gain.linearRampToValueAtTime(110, t + 1.5);
    fmOsc.connect(fmDepth);
    fmOsc.start(t);
    fmOsc.stop(t + 1.65);

    voices.forEach((v) => {
      const osc = ctx.createOscillator();
      osc.type = v.type;
      osc.frequency.setValueAtTime(v.base, t);
      osc.frequency.exponentialRampToValueAtTime(v.peak, t + 0.085);
      osc.frequency.linearRampToValueAtTime(v.peak * 0.93, t + 0.42);
      osc.frequency.exponentialRampToValueAtTime(v.end, t + 1.55);
      fmDepth.connect(osc.frequency);

      const g = ctx.createGain();
      g.gain.setValueAtTime(v.gain, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
      osc.connect(g);
      g.connect(voiceMix);
      osc.start(t);
      osc.stop(t + 1.65);
    });

    [
      { freqStart: 860, freqEnd: 680, Q: 3.4, gain: 1.1 },
      { freqStart: 1850, freqEnd: 1520, Q: 4.2, gain: 1.25 },
      { freqStart: 3150, freqEnd: 2450, Q: 3.8, gain: 0.95 },
    ].forEach((band) => {
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(band.freqStart * pitch, t);
      bp.frequency.exponentialRampToValueAtTime(band.freqEnd * pitch, t + 1.45);
      bp.Q.value = band.Q;
      const g = ctx.createGain();
      g.gain.value = band.gain;
      voiceMix.connect(bp);
      bp.connect(g);
      g.connect(shaper);
    });

    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = this.noiseBuffer;
    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(2600, t);
    noiseFilter.frequency.exponentialRampToValueAtTime(1450, t + 1.45);
    noiseFilter.Q.value = 0.9;
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(1.15, t);
    noiseGain.gain.setValueAtTime(0.85, t + 0.7);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 1.55);
    noiseSrc.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(shaper);
    noiseSrc.start(t);
    noiseSrc.stop(t + 1.6);

    const screechOsc = ctx.createOscillator();
    screechOsc.type = 'sawtooth';
    screechOsc.frequency.setValueAtTime(1950 * pitch, t);
    screechOsc.frequency.exponentialRampToValueAtTime(2720 * pitch, t + 0.09);
    screechOsc.frequency.exponentialRampToValueAtTime(1480 * pitch, t + 1.3);
    fmDepth.connect(screechOsc.frequency);
    const screechFilter = ctx.createBiquadFilter();
    screechFilter.type = 'bandpass';
    screechFilter.frequency.value = 2450;
    screechFilter.Q.value = 2.2;
    const screechGain = ctx.createGain();
    screechGain.gain.setValueAtTime(0.45, t);
    screechGain.gain.exponentialRampToValueAtTime(0.001, t + 1.35);
    screechOsc.connect(screechFilter);
    screechFilter.connect(screechGain);
    screechGain.connect(shaper);
    screechOsc.start(t);
    screechOsc.stop(t + 1.4);

    const growl = ctx.createOscillator();
    growl.type = 'sawtooth';
    growl.frequency.setValueAtTime(102 * pitch, t);
    growl.frequency.exponentialRampToValueAtTime(58 * pitch, t + 1.5);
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
    growlGain.connect(comp);
    growl.start(t);
    growlLfo.start(t);
    growl.stop(t + 1.6);
    growlLfo.stop(t + 1.6);
  }

  public playVictoryChime(): void {
    this.desiredThemeMode = 'off';
    this.themePlayer.setMode('off');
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

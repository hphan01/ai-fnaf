export type ThemeMode = 'off' | 'lobby' | 'shift';

export interface ThemeStep {
  melodyHz: number | null;
  bassHz: number | null;
  padHz: number[] | null;
  tick: boolean;
}

/**
 * 32-step (4 bars x 8 eighth notes at ~68 BPM) haunting D harmonic-minor / Phrygian
 * pizzeria horror theme designed for both the lobby screen and tense night-shift background play.
 */
export const CREEPY_THEME_STEPS: ThemeStep[] = [
  // Bar 1: Dm (D - A - F - E - D - A - F - A)
  { melodyHz: 587.33, bassHz: 73.42, padHz: [146.83, 174.61, 220.0], tick: true },
  { melodyHz: 440.0, bassHz: null, padHz: null, tick: false },
  { melodyHz: 698.46, bassHz: null, padHz: null, tick: false },
  { melodyHz: 659.25, bassHz: null, padHz: null, tick: false },
  { melodyHz: 587.33, bassHz: null, padHz: null, tick: true },
  { melodyHz: 440.0, bassHz: null, padHz: null, tick: false },
  { melodyHz: 349.23, bassHz: null, padHz: null, tick: false },
  { melodyHz: 440.0, bassHz: null, padHz: null, tick: false },

  // Bar 2: Bbmaj7/Dm creep (D - Bb - F - E - D - Bb - G - Bb)
  { melodyHz: 587.33, bassHz: 58.27, padHz: [116.54, 174.61, 220.0], tick: true },
  { melodyHz: 466.16, bassHz: null, padHz: null, tick: false },
  { melodyHz: 698.46, bassHz: null, padHz: null, tick: false },
  { melodyHz: 659.25, bassHz: null, padHz: null, tick: false },
  { melodyHz: 587.33, bassHz: null, padHz: null, tick: true },
  { melodyHz: 466.16, bassHz: null, padHz: null, tick: false },
  { melodyHz: 392.0, bassHz: null, padHz: null, tick: false },
  { melodyHz: 466.16, bassHz: null, padHz: null, tick: false },

  // Bar 3: A7(b9) unsettling tension (C# - A - E - F - E - C# - Bb - A)
  { melodyHz: 554.37, bassHz: 55.0, padHz: [110.0, 164.81, 233.08], tick: true },
  { melodyHz: 440.0, bassHz: null, padHz: null, tick: false },
  { melodyHz: 659.25, bassHz: null, padHz: null, tick: false },
  { melodyHz: 698.46, bassHz: null, padHz: null, tick: false },
  { melodyHz: 659.25, bassHz: null, padHz: null, tick: true },
  { melodyHz: 554.37, bassHz: null, padHz: null, tick: false },
  { melodyHz: 466.16, bassHz: null, padHz: null, tick: false },
  { melodyHz: 440.0, bassHz: null, padHz: null, tick: false },

  // Bar 4: Dm(tritone turn) (D - Ab - F - E - D - C# - A - F)
  { melodyHz: 587.33, bassHz: 51.91, padHz: [146.83, 174.61, 207.65], tick: true },
  { melodyHz: 415.3, bassHz: null, padHz: null, tick: false },
  { melodyHz: 698.46, bassHz: null, padHz: null, tick: false },
  { melodyHz: 659.25, bassHz: null, padHz: null, tick: false },
  { melodyHz: 587.33, bassHz: 55.0, padHz: null, tick: true },
  { melodyHz: 554.37, bassHz: null, padHz: null, tick: false },
  { melodyHz: 440.0, bassHz: null, padHz: null, tick: false },
  { melodyHz: 349.23, bassHz: null, padHz: null, tick: false },
];

export class CreepyThemePlayer {
  private ctx: AudioContext | null = null;
  private busGain: GainNode | null = null;
  private stepTimer: number | null = null;
  private stepIndex = 0;
  private mode: ThemeMode = 'off';
  private tension = 1;
  private lastResyncCtxTime = -1;

  public attach(ctx: AudioContext, destination: AudioNode): void {
    if (this.ctx === ctx && this.busGain) return;
    this.ctx = ctx;
    this.lastResyncCtxTime = -1;
    this.busGain = ctx.createGain();
    this.busGain.gain.value = 0;
    this.busGain.connect(destination);
  }

  public setMode(nextMode: ThemeMode, tension = 1): void {
    const clampedTension = Math.max(0.8, Math.min(1.6, tension));
    if (
      this.ctx &&
      this.busGain &&
      this.mode === nextMode &&
      Math.abs(this.tension - clampedTension) < 0.01 &&
      (nextMode === 'off' || this.stepTimer !== null)
    ) {
      return;
    }

    this.tension = clampedTension;
    if (!this.ctx || !this.busGain) {
      this.mode = nextMode;
      return;
    }

    const t = this.ctx.currentTime;
    const targetGain = nextMode === 'lobby' ? 0.36 : nextMode === 'shift' ? 0.2 : 0;

    if (nextMode === 'off') {
      this.mode = 'off';
      this.stopScheduler();
      this.busGain.gain.cancelScheduledValues(t);
      this.busGain.gain.setTargetAtTime(0, t, 0.05);
      return;
    }

    const wasOff = this.mode === 'off';
    this.mode = nextMode;
    this.busGain.gain.cancelScheduledValues(t);
    this.busGain.gain.setTargetAtTime(targetGain, t, wasOff ? 0.25 : 0.35);

    if (this.stepTimer === null) {
      if (wasOff) {
        this.stepIndex = 0;
      }
      if (this.ctx.state === 'running') {
        this.lastResyncCtxTime = t;
        this.playCurrentStep();
      }
      // ~68 BPM eighth-note grid (440ms per step)
      this.stepTimer = window.setInterval(() => {
        this.playCurrentStep();
      }, 440);
    }
  }

  public resyncOnResume(): void {
    if (!this.ctx || !this.busGain || this.mode === 'off') return;
    if (this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    if (this.lastResyncCtxTime >= 0 && Math.abs(t - this.lastResyncCtxTime) < 0.12) {
      return;
    }
    this.lastResyncCtxTime = t;

    const targetGain = this.mode === 'lobby' ? 0.36 : this.mode === 'shift' ? 0.2 : 0;
    this.busGain.gain.cancelScheduledValues(t);
    this.busGain.gain.setValueAtTime(0.001, t);
    this.busGain.gain.setTargetAtTime(targetGain, t, 0.2);

    this.stopScheduler();
    this.stepIndex = 0;
    this.playCurrentStep();
    this.stepTimer = window.setInterval(() => {
      this.playCurrentStep();
    }, 440);
  }

  public stopImmediate(): void {
    this.mode = 'off';
    this.stopScheduler();
    if (this.ctx && this.busGain) {
      const t = this.ctx.currentTime;
      this.busGain.gain.cancelScheduledValues(t);
      this.busGain.gain.setValueAtTime(0, t);
    }
  }

  private stopScheduler(): void {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private playCurrentStep(): void {
    if (!this.ctx || !this.busGain || this.mode === 'off' || this.ctx.state !== 'running') return;
    const step = CREEPY_THEME_STEPS[this.stepIndex % CREEPY_THEME_STEPS.length];
    const currentStepIdx = this.stepIndex;
    this.stepIndex = (this.stepIndex + 1) % CREEPY_THEME_STEPS.length;

    const ctx = this.ctx;
    const t = ctx.currentTime;
    const isLobby = this.mode === 'lobby';

    // 1. Dusty detuned music-box / celesta melody
    if (step.melodyHz !== null) {
      // Subtle warped tape pitch wobble as tension rises
      const warp = Math.sin(currentStepIdx * 0.65) * (isLobby ? 0.004 : 0.007 * this.tension);
      const freq = step.melodyHz * (1 + warp);

      const carrier = ctx.createOscillator();
      carrier.type = 'triangle';
      carrier.frequency.setValueAtTime(freq, t);
      carrier.frequency.linearRampToValueAtTime(freq * 0.996, t + 0.85);

      // Ghostly celesta overtone (2x with slight detune)
      const overtone = ctx.createOscillator();
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2.003, t);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(isLobby ? 2700 : 1950, t);
      filter.frequency.exponentialRampToValueAtTime(720, t + 0.95);

      const melGain = ctx.createGain();
      const peak = isLobby ? 0.24 : 0.17;
      melGain.gain.setValueAtTime(0.0001, t);
      melGain.gain.linearRampToValueAtTime(peak, t + 0.015);
      melGain.gain.exponentialRampToValueAtTime(0.001, t + 1.05);

      const overGain = ctx.createGain();
      overGain.gain.setValueAtTime(peak * 0.28, t);
      overGain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      carrier.connect(filter);
      overtone.connect(overGain);
      overGain.connect(filter);
      filter.connect(melGain);
      melGain.connect(this.busGain);

      carrier.start(t);
      overtone.start(t);
      carrier.stop(t + 1.1);
      overtone.stop(t + 0.6);
    }

    // 2. Deep eerie sub-bass pulse at bar boundaries
    if (step.bassHz !== null) {
      const sub = ctx.createOscillator();
      sub.type = 'sawtooth';
      sub.frequency.setValueAtTime(step.bassHz, t);

      const subDetune = ctx.createOscillator();
      subDetune.type = 'triangle';
      subDetune.frequency.setValueAtTime(step.bassHz * 0.996, t);

      const bassFilter = ctx.createBiquadFilter();
      bassFilter.type = 'lowpass';
      bassFilter.frequency.setValueAtTime(isLobby ? 240 : 185, t);
      bassFilter.frequency.exponentialRampToValueAtTime(105, t + 3.2);

      const bassGain = ctx.createGain();
      const bassPeak = isLobby ? 0.34 : 0.25;
      bassGain.gain.setValueAtTime(0.0001, t);
      bassGain.gain.linearRampToValueAtTime(bassPeak, t + 0.18);
      bassGain.gain.exponentialRampToValueAtTime(0.001, t + 3.4);

      sub.connect(bassFilter);
      subDetune.connect(bassFilter);
      bassFilter.connect(bassGain);
      bassGain.connect(this.busGain);

      sub.start(t);
      subDetune.start(t);
      sub.stop(t + 3.5);
      subDetune.stop(t + 3.5);
    }

    // 3. Haunted distant organ/pad chord swell
    if (step.padHz !== null) {
      step.padHz.forEach((pFreq, idx) => {
        const padOsc = ctx.createOscillator();
        padOsc.type = idx === 1 ? 'sawtooth' : 'sine';
        padOsc.frequency.setValueAtTime(pFreq * (idx === 1 ? 1.003 : 0.998), t);

        const padFilter = ctx.createBiquadFilter();
        padFilter.type = 'bandpass';
        padFilter.frequency.setValueAtTime(isLobby ? 640 : 480, t);
        padFilter.Q.value = 1.6;

        const padGain = ctx.createGain();
        const padPeak = isLobby ? 0.085 : 0.05;
        padGain.gain.setValueAtTime(0.0001, t);
        padGain.gain.linearRampToValueAtTime(padPeak, t + 0.9);
        padGain.gain.exponentialRampToValueAtTime(0.001, t + 3.35);

        padOsc.connect(padFilter);
        padFilter.connect(padGain);
        padGain.connect(this.busGain!);

        padOsc.start(t);
        padOsc.stop(t + 3.45);
      });
    }

    // 4. Subtle clockwork pendulum tick reminding player time is ticking
    if (step.tick) {
      const tickOsc = ctx.createOscillator();
      tickOsc.type = 'sine';
      tickOsc.frequency.setValueAtTime(currentStepIdx % 8 === 0 ? 1550 : 1180, t);
      tickOsc.frequency.exponentialRampToValueAtTime(420, t + 0.025);

      const tickGain = ctx.createGain();
      tickGain.gain.setValueAtTime(isLobby ? 0.04 : 0.026, t);
      tickGain.gain.exponentialRampToValueAtTime(0.001, t + 0.032);

      tickOsc.connect(tickGain);
      tickGain.connect(this.busGain);
      tickOsc.start(t);
      tickOsc.stop(t + 0.04);
    }
  }
}

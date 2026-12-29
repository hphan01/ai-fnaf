import { useEffect, useState } from 'react';
import { StaticOverlay } from './StaticOverlay';
import type { AnimatronicId, CutoutSet } from './types';

interface JumpscareViewProps {
  killer: AnimatronicId | 'outage' | null;
  cutouts: CutoutSet;
  onComplete: () => void;
}

interface ScareProfile {
  label: string;
  src: string;
  flashBg: string;
  vignetteColor: string;
  eyeFlareColor: string;
  boyEyeY: string;
  suitEyeY: string;
  boyEyeW: string;
  suitEyeW: string;
  /** Subtle extra zoom on grab so artwork edges never reveal framing artifacts */
  grabScaleClass: string;
  /** Tight lunge focal point right on the snarling face before snapping wide to grab */
  lungeOrigin: string;
  /** Slight horizontal/vertical tilt on lunge for unique attack personality */
  lungeMotionClass: string;
  strobeMs: number;
  staticFlashOpacity: number;
  staticBaseOpacity: number;
}

export function JumpscareView({ killer, cutouts, onComplete }: JumpscareViewProps) {
  const [phase, setPhase] = useState<'lunge' | 'grab'>('lunge');
  const [flash, setFlash] = useState(false);

  const key: AnimatronicId | 'outage' = killer ?? 'dustin';

  const profiles: Record<AnimatronicId | 'outage', ScareProfile> = {
    dustin: {
      label: 'Rusted Bear',
      src: cutouts.jumpscareRustGrab,
      flashBg: 'bg-[#4f0606]',
      vignetteColor: 'rgba(155, 8, 8, 0.86)',
      eyeFlareColor: 'rgba(255, 22, 22, 0.72)',
      boyEyeY: '48%',
      suitEyeY: '27%',
      boyEyeW: '13%',
      suitEyeW: '16%',
      grabScaleClass: 'scale-[1.06]',
      lungeOrigin: '50% 52%',
      lungeMotionClass: 'scale-[1.42] -rotate-2',
      strobeMs: 52,
      staticFlashOpacity: 0.44,
      staticBaseOpacity: 0.24,
    },
    stalker: {
      label: 'Indigo Bunny',
      src: cutouts.jumpscareBunnyDroolGrab,
      flashBg: 'bg-[#2a0742]',
      vignetteColor: 'rgba(128, 12, 168, 0.82)',
      eyeFlareColor: 'rgba(255, 32, 92, 0.72)',
      boyEyeY: '49%',
      suitEyeY: '27%',
      boyEyeW: '13%',
      suitEyeW: '17%',
      grabScaleClass: 'scale-[1.06]',
      lungeOrigin: '50% 50%',
      lungeMotionClass: 'scale-[1.46] rotate-2',
      strobeMs: 46,
      staticFlashOpacity: 0.48,
      staticBaseOpacity: 0.26,
    },
    chicken: {
      label: 'Yellow Chicken',
      src: cutouts.jumpscareChickenGrab,
      flashBg: 'bg-[#4a2604]',
      vignetteColor: 'rgba(180, 68, 6, 0.84)',
      eyeFlareColor: 'rgba(255, 44, 18, 0.75)',
      boyEyeY: '47%',
      suitEyeY: '26%',
      boyEyeW: '13%',
      suitEyeW: '17%',
      grabScaleClass: 'scale-[1.06]',
      lungeOrigin: '50% 50%',
      lungeMotionClass: 'scale-[1.4] -rotate-1',
      strobeMs: 50,
      staticFlashOpacity: 0.42,
      staticBaseOpacity: 0.22,
    },
    watcher: {
      label: 'Crimson Fox',
      src: cutouts.jumpscareFoxGrab,
      flashBg: 'bg-[#5c0404]',
      vignetteColor: 'rgba(190, 10, 10, 0.9)',
      eyeFlareColor: 'rgba(255, 16, 16, 0.82)',
      boyEyeY: '49%',
      suitEyeY: '28%',
      boyEyeW: '14%',
      suitEyeW: '12%',
      grabScaleClass: 'scale-[1.06]',
      lungeOrigin: '48% 50%',
      lungeMotionClass: 'scale-[1.48] rotate-3',
      strobeMs: 42,
      staticFlashOpacity: 0.5,
      staticBaseOpacity: 0.25,
    },
    golden: {
      label: 'Golden Bear',
      src: cutouts.jumpscareGoldenGrab,
      flashBg: 'bg-[#3d2d04]',
      vignetteColor: 'rgba(180, 128, 8, 0.8)',
      eyeFlareColor: 'rgba(255, 30, 30, 0.82)',
      boyEyeY: '45%',
      suitEyeY: '26%',
      boyEyeW: '15%',
      suitEyeW: '16%',
      grabScaleClass: 'scale-[1.06]',
      lungeOrigin: '50% 48%',
      lungeMotionClass: 'scale-[1.36]',
      strobeMs: 64,
      staticFlashOpacity: 0.58,
      staticBaseOpacity: 0.36,
    },
    outage: {
      label: 'Blackout Bear',
      src: cutouts.jumpscareBlackoutGrab,
      flashBg: 'bg-[#081b2e]',
      vignetteColor: 'rgba(14, 58, 112, 0.86)',
      eyeFlareColor: 'rgba(255, 20, 20, 0.86)',
      boyEyeY: '48%',
      suitEyeY: '25%',
      boyEyeW: '13%',
      suitEyeW: '15%',
      grabScaleClass: 'scale-[1.12]',
      lungeOrigin: '50% 50%',
      lungeMotionClass: 'scale-[1.48] -rotate-2',
      strobeMs: 58,
      staticFlashOpacity: 0.46,
      staticBaseOpacity: 0.28,
    },
  };

  const profile = profiles[key];

  useEffect(() => {
    const grabTimer = window.setTimeout(() => setPhase('grab'), 175);
    const strobe = window.setInterval(() => setFlash((f) => !f), profile.strobeMs);
    const finish = window.setTimeout(() => onComplete(), 1850);
    return () => {
      window.clearTimeout(grabTimer);
      window.clearInterval(strobe);
      window.clearTimeout(finish);
    };
  }, [onComplete, profile.strobeMs]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        flash ? profile.flashBg : 'bg-[#030304]'
      }`}
    >
      {/* Full-viewport unique drooling & fanged cel-shaded jumpscare */}
      <div
        className={`relative flex h-full w-full items-center justify-center transition-transform duration-100 motion-reduce:transform-none ${
          phase === 'grab' ? 'animate-grab-zoom' : 'animate-jumpscare'
        }`}
      >
        <img
          src={profile.src}
          alt={`${profile.label} snarling fanged jumpscare`}
          draggable={false}
          referrerPolicy="no-referrer"
          style={{ transformOrigin: profile.lungeOrigin }}
          className={`h-full w-full object-cover transition-transform duration-150 motion-reduce:transform-none ${
            phase === 'grab' ? profile.grabScaleClass : profile.lungeMotionClass
          } ${
            flash ? 'brightness-[1.24] contrast-[1.32]' : 'brightness-[0.94] contrast-[1.42]'
          }`}
        />

        {/* Pulsing dual demonic eye-flare glow layered over the boy's and suit's eyes */}
        {phase === 'grab' && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-75"
              style={{
                opacity: flash ? 0.8 : 0.38,
                background: `radial-gradient(ellipse ${profile.boyEyeW} 7% at 50% ${profile.boyEyeY}, ${profile.eyeFlareColor} 0%, rgba(160, 0, 0, 0.22) 55%, transparent 100%)`,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-75"
              style={{
                opacity: flash ? 0.72 : 0.32,
                background: `radial-gradient(ellipse ${profile.suitEyeW} 8% at ${
                  key === 'watcher' ? '56%' : '50%'
                } ${profile.suitEyeY}, ${profile.eyeFlareColor} 0%, rgba(140, 0, 0, 0.18) 55%, transparent 100%)`,
              }}
            />
          </>
        )}
      </div>

      {/* Tightening per-suit squeeze vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          boxShadow: flash
            ? `inset 0 0 185px 52px ${profile.vignetteColor}`
            : 'inset 0 0 155px 38px rgba(0, 0, 0, 0.94)',
        }}
      />

      <div className="pointer-events-none absolute inset-0 z-40">
        <StaticOverlay opacity={flash ? profile.staticFlashOpacity : profile.staticBaseOpacity} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-40 crt-scanlines" />
    </div>
  );
}

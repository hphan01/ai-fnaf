import { useEffect, useState } from 'react';
import { StaticOverlay } from './StaticOverlay';
import type { AnimatronicId, CutoutSet } from './types';

interface JumpscareViewProps {
  killer: AnimatronicId | 'outage' | null;
  cutouts: CutoutSet;
  onComplete: () => void;
}

export function JumpscareView({ killer, cutouts, onComplete }: JumpscareViewProps) {
  const [phase, setPhase] = useState<'lunge' | 'grab'>('lunge');
  const [flash, setFlash] = useState(false);

  useEffect(() => {
    const grabTimer = window.setTimeout(() => setPhase('grab'), 190);
    const strobe = window.setInterval(() => setFlash((f) => !f), 55);
    const finish = window.setTimeout(() => onComplete(), 1800);
    return () => {
      window.clearTimeout(grabTimer);
      window.clearInterval(strobe);
      window.clearTimeout(finish);
    };
  }, [onComplete]);

  const isBunny = killer === 'stalker';
  const imgSrc =
    phase === 'grab'
      ? isBunny
        ? cutouts.jumpscareBunnyGrab
        : cutouts.jumpscareBearGrab
      : isBunny
      ? cutouts.jumpscareBunny
      : cutouts.jumpscareBear;

  const variantTint =
    killer === 'watcher'
      ? 'hue-rotate-[-12deg] saturate-[1.85] contrast-[1.2]'
      : killer === 'chicken'
      ? 'sepia-[0.85] hue-rotate-[8deg] saturate-[2.1]'
      : killer === 'golden'
      ? 'sepia-[0.72] hue-rotate-[12deg] saturate-[1.5]'
      : '';

  const armColor = isBunny
    ? '#3f3d69'
    : killer === 'watcher'
    ? '#7a221d'
    : killer === 'chicken'
    ? '#b58d26'
    : killer === 'golden'
    ? '#8c6d23'
    : '#3c3f46';

  const killerLabel =
    killer === 'stalker'
      ? 'Indigo Bunny'
      : killer === 'chicken'
      ? 'Yellow Chicken'
      : killer === 'watcher'
      ? 'Crimson Fox'
      : killer === 'golden'
      ? 'Golden Bear'
      : killer === 'outage'
      ? 'Blackout Bear'
      : 'Rusted Bear';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center overflow-hidden ${
        flash ? 'bg-[#4d0505]' : 'bg-[#030304]'
      }`}
    >
      {/* Full-viewport snarling grab jumpscare */}
      <div
        className={`relative flex h-full w-full items-center justify-center ${
          phase === 'grab' ? 'animate-grab-zoom' : 'animate-jumpscare'
        }`}
      >
        <img
          src={imgSrc}
          alt={`${killerLabel} growling jumpscare grab`}
          draggable={false}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-cover ${variantTint} ${
            flash ? 'brightness-[1.3] contrast-[1.45]' : 'brightness-[0.95] contrast-[1.55]'
          }`}
        />

        {/* Extra pulsing red demonic eye-flare glow layered dead-center over the growling face */}
        {phase === 'grab' && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-75"
            style={{
              opacity: flash ? 0.85 : 0.45,
              background:
                'radial-gradient(ellipse 14% 7% at 50% 47%, rgba(255, 20, 20, 0.72) 0%, rgba(180, 0, 0, 0.28) 55%, transparent 100%)',
            }}
          />
        )}
      </div>

      {/* Foreground closing animatronic claw arms wrapping around the edges of the screen */}
      <svg
        aria-hidden="true"
        viewBox="0 0 260 400"
        className="pointer-events-none fixed inset-y-[-10%] left-[-6%] z-30 h-[120vh] w-[28vw] max-w-[340px] opacity-95 drop-shadow-[10px_0_24px_rgba(0,0,0,0.98)] animate-wrap-left"
      >
        <path
          d="M -20 420 L 20 260 L 58 210 L 96 150 L 122 142 L 136 160 L 114 218 L 154 158 L 180 156 L 188 180 L 146 250 L 194 214 L 214 224 L 208 248 L 154 304 L 182 328 L 164 352 L 118 338 L 76 420 Z"
          fill={armColor}
          stroke="#050507"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <path d="M 38 292 L 110 250 M 56 322 L 136 286" stroke="#101218" strokeWidth="8" />
        <path d="M 118 158 L 128 148 M 166 168 L 178 164 M 196 226 L 208 228" stroke="#c81e1e" strokeWidth="5" />
      </svg>

      <svg
        aria-hidden="true"
        viewBox="0 0 260 400"
        className="pointer-events-none fixed inset-y-[-10%] right-[-6%] z-30 h-[120vh] w-[28vw] max-w-[340px] -scale-x-100 opacity-95 drop-shadow-[-10px_0_24px_rgba(0,0,0,0.98)] animate-wrap-right"
      >
        <path
          d="M -20 420 L 20 260 L 58 210 L 96 150 L 122 142 L 136 160 L 114 218 L 154 158 L 180 156 L 188 180 L 146 250 L 194 214 L 214 224 L 208 248 L 154 304 L 182 328 L 164 352 L 118 338 L 76 420 Z"
          fill={armColor}
          stroke="#050507"
          strokeWidth="12"
          strokeLinejoin="round"
        />
        <path d="M 38 292 L 110 250 M 56 322 L 136 286" stroke="#101218" strokeWidth="8" />
        <path d="M 118 158 L 128 148 M 166 168 L 178 164 M 196 226 L 208 228" stroke="#c81e1e" strokeWidth="5" />
      </svg>

      {/* Tightening crimson squeeze vignette around the grabbed screen */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-30"
        style={{
          boxShadow: flash
            ? 'inset 0 0 190px 55px rgba(155, 8, 8, 0.88)'
            : 'inset 0 0 160px 40px rgba(0, 0, 0, 0.96)',
        }}
      />

      <div className="pointer-events-none absolute inset-0 z-40">
        <StaticOverlay opacity={flash ? 0.5 : 0.3} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-40 crt-scanlines" />
    </div>
  );
}

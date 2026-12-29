import { Layers, Lock, Play, RotateCcw, Star, Volume2, VolumeX, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NIGHT_CONFIGS } from './constants';
import { isMobileDevice } from './MobileLandscapeGuard';
import { StaticOverlay } from './StaticOverlay';
import type { CutoutSet, NightConfig } from './types';

interface TitleScreenProps {
  selectedNight: NightConfig;
  onSelectNight: (config: NightConfig) => void;
  onStartGame: () => void;
  onPreviewJumpscare: () => void;
  onOpenStudio?: () => void;
  onResetProgress: () => void;
  muted: boolean;
  onToggleMute: () => void;
  cutouts: CutoutSet;
  bestNightCleared: number;
}

function hasAdminQueryFlag(): boolean {
  try {
    return new URLSearchParams(window.location.search).get('admin') === 'true';
  } catch {
    return false;
  }
}

export function TitleScreen({
  selectedNight,
  onSelectNight,
  onStartGame,
  onPreviewJumpscare,
  onOpenStudio,
  onResetProgress,
  muted,
  onToggleMute,
  cutouts,
  bestNightCleared,
}: TitleScreenProps) {
  const [heroIdx, setHeroIdx] = useState(0);
  const [isAdmin] = useState<boolean>(hasAdminQueryFlag);
  const [touchDevice] = useState<boolean>(isMobileDevice);
  const unlockedMaxNight = Math.min(5, bestNightCleared + 1);

  const heroFrames = [
    cutouts.jumpscareRustGrab,
    cutouts.jumpscareBunnyDroolGrab,
    cutouts.jumpscareChickenGrab,
    cutouts.jumpscareFoxGrab,
    cutouts.jumpscareGoldenGrab,
    cutouts.jumpscareBlackoutGrab,
  ];

  useEffect(() => {
    const t = window.setInterval(() => {
      setHeroIdx((prev) => (prev + 1) % heroFrames.length);
    }, 5200);
    return () => window.clearInterval(t);
  }, [heroFrames.length]);

  const heroSrc = heroFrames[heroIdx % heroFrames.length];

  return (
    <div className="relative flex h-dvh w-screen overflow-hidden bg-[#040406] text-white select-none">
      {/* Right-anchored heavy robotic suit peeking through static */}
      <div className="pointer-events-none absolute inset-y-0 right-0 flex w-full items-center justify-end overflow-hidden md:w-[70%]">
        <img
          src={heroSrc}
          alt="Cel-shaded robotic suit peeking through the static"
          draggable={false}
          referrerPolicy="no-referrer"
          className="h-[108%] w-auto max-w-none translate-x-[6%] object-contain brightness-[0.72] contrast-[1.28] animate-robot-head-subtle"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, #040406 8%, rgba(4,4,6,0.72) 40%, rgba(4,4,6,0.12) 100%)',
          }}
        />
      </div>

      {/* Analog static & scanlines */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <StaticOverlay opacity={0.28} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 crt-scanlines" />
      <div className="pointer-events-none absolute inset-0 z-10 crt-vignette" />

      {/* Top right utility buttons */}
      <div className="absolute right-4 top-3 sm:right-6 sm:top-6 z-30 flex items-center gap-2.5">
        {isAdmin && onOpenStudio && (
          <button
            type="button"
            onClick={onOpenStudio}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-white/25 bg-black/55 px-3.5 text-xs font-medium text-white/90 hover:border-white/60 hover:bg-black/80 transition-colors cursor-pointer"
          >
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            <span>All Suits</span>
          </button>
        )}
        {isAdmin && (
          <button
            type="button"
            onClick={() => onPreviewJumpscare()}
            className="inline-flex h-10 items-center gap-2 rounded-md border border-[#dc2626]/55 bg-[#2a0a0a]/75 px-3.5 text-xs font-medium text-[#fca5a5] hover:border-[#ef4444] hover:bg-[#420d0d]/90 transition-colors cursor-pointer"
          >
            <Zap className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Test Jumpscare</span>
          </button>
        )}
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-white/25 bg-black/55 text-white/90 hover:border-white/60 hover:bg-black/80 transition-colors cursor-pointer"
        >
          {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
        </button>
      </div>

      {/* Left classic FNaF 1 vertical title stack with 5-Night Progression Locks */}
      <div className="relative z-20 flex h-full w-full max-w-2xl flex-col justify-between overflow-y-auto px-6 py-4 sm:px-10 sm:py-7 lg:px-14 lg:py-12">
        <div>
          <p className="font-mono text-[11px] sm:text-xs tracking-[0.26em] text-[#dc2626] uppercase">
            Night Shift Surveillance
          </p>
          <h1 className="mt-1.5 sm:mt-3 font-[var(--font-display)] text-[clamp(2.2rem,5.2vw,5.25rem)] font-bold uppercase leading-[0.94] tracking-tight text-white [text-wrap:balance]">
            Five Nights
            <br />
            <span className="whitespace-nowrap">of Dustin</span>
          </h1>
          <p className="mt-2.5 sm:mt-5 max-w-md text-xs sm:text-sm leading-relaxed text-[#b8bfcc]">
            Complete each night to unlock the next shift. Watch the robotic bear, bunny, chicken, and fox across CCTV cameras, hold Pirate Cove, conserve power, and survive until 6:00 AM.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 sm:gap-4 pt-3">
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Select night">
            {NIGHT_CONFIGS.map((cfg) => {
              const unlocked = cfg.night <= unlockedMaxNight;
              const cleared = cfg.night <= bestNightCleared;
              const active = cfg.night === selectedNight.night && unlocked;
              return (
                <button
                  key={cfg.night}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectNight(cfg)}
                  title={
                    unlocked
                      ? cleared
                        ? `${cfg.label} cleared`
                        : `Start ${cfg.label}`
                      : `Complete Night ${cfg.night - 1} to unlock`
                  }
                  className={`inline-flex h-10 items-center gap-1.5 rounded-md px-3.5 font-mono text-xs font-bold uppercase tracking-wider whitespace-nowrap transition-colors ${
                    active
                      ? 'bg-[#dc2626] text-white cursor-pointer'
                      : unlocked
                      ? 'border border-white/30 bg-black/60 text-[#d4dae6] hover:border-white/70 hover:text-white cursor-pointer'
                      : 'border border-white/12 bg-black/40 text-[#5c6475] cursor-not-allowed opacity-70'
                  }`}
                >
                  {!unlocked ? (
                    <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                  ) : cleared ? (
                    <Star className="h-3 w-3 shrink-0 fill-[#f59e0b] text-[#f59e0b]" aria-hidden="true" />
                  ) : null}
                  <span>{cfg.label}</span>
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs text-[#9aa3b2]">{selectedNight.subtitle}</p>

          <div className="flex flex-wrap items-center gap-5 pt-1">
            <button
              type="button"
              onClick={onStartGame}
              className="inline-flex h-12 items-center gap-3 rounded-md bg-white px-7 font-[var(--font-display)] text-lg font-bold uppercase tracking-[0.14em] text-[#0b0d12] hover:bg-[#e7ebf2] transition-colors cursor-pointer"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Start {selectedNight.label}</span>
            </button>

            {bestNightCleared > 0 && (
              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-[#f59e0b] tabular-nums">
                  {bestNightCleared}/5 nights cleared
                </span>
                <button
                  type="button"
                  onClick={onResetProgress}
                  className="inline-flex items-center gap-1 font-mono text-[11px] text-[#8d96a8] hover:text-white underline underline-offset-4 cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset progress</span>
                </button>
              </div>
            )}
          </div>

          <p className="font-mono text-[11px] text-[#7a8394]">
            {touchDevice
              ? 'Controls · Swipe left/right to look · Tap Door/Light switches & Open Cameras'
              : 'Controls · Move mouse / A & D to look · Space for Cameras · Q / E for Doors · Z / C for Lights'}
          </p>
        </div>
      </div>
    </div>
  );
}

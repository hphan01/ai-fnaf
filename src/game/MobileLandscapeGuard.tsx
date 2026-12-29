import { Maximize2, RotateCw } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { soundEngine } from './soundEngine';
import { StaticOverlay } from './StaticOverlay';

export function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const isCoarsePointer = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const hasTouch = (navigator.maxTouchPoints ?? 0) > 0;
  const mobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  return isCoarsePointer || mobileUA || (hasTouch && Math.min(window.innerWidth, window.innerHeight) <= 1024);
}

export function isMobilePortraitViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (h <= w) return false;
  return w <= 767 || (isMobileDevice() && w <= 1024);
}

export async function tryForceLandscape(): Promise<boolean> {
  if (typeof window === 'undefined' || !isMobileDevice()) return false;
  try {
    const docEl = document.documentElement as HTMLElement & {
      webkitRequestFullscreen?: () => Promise<void> | void;
    };
    if (!document.fullscreenElement) {
      if (typeof docEl.requestFullscreen === 'function') {
        await docEl.requestFullscreen().catch(() => undefined);
      } else if (typeof docEl.webkitRequestFullscreen === 'function') {
        await Promise.resolve(docEl.webkitRequestFullscreen()).catch(() => undefined);
      }
    }
    const orientation = screen.orientation as ScreenOrientation & {
      lock?: (orientation: 'landscape' | 'landscape-primary') => Promise<void>;
    };
    if (orientation && typeof orientation.lock === 'function') {
      await orientation.lock('landscape');
      return true;
    }
  } catch {
    // Expected on iOS Safari or restricted iframes where programmatic orientation lock is blocked
  }
  return false;
}

interface MobileLandscapeGuardProps {
  onBlockedChange?: (blocked: boolean) => void;
}

export function MobileLandscapeGuard({ onBlockedChange }: MobileLandscapeGuardProps) {
  const [portraitBlocked, setPortraitBlocked] = useState<boolean>(isMobilePortraitViewport);
  const [lockAttemptedFailed, setLockAttemptedFailed] = useState(false);

  const canTryOrientationLock =
    typeof window !== 'undefined' &&
    typeof screen !== 'undefined' &&
    Boolean((screen.orientation as { lock?: unknown } | undefined)?.lock);

  const evaluate = useCallback(() => {
    const blocked = isMobilePortraitViewport();
    setPortraitBlocked(blocked);
    onBlockedChange?.(blocked);
    if (!blocked) {
      setLockAttemptedFailed(false);
    }
  }, [onBlockedChange]);

  useEffect(() => {
    evaluate();
    const mql = window.matchMedia?.('(orientation: portrait)');
    const onOrientationChange = () => {
      evaluate();
      window.setTimeout(evaluate, 120);
    };

    window.addEventListener('resize', evaluate);
    window.addEventListener('orientationchange', onOrientationChange);
    screen.orientation?.addEventListener?.('change', onOrientationChange);
    mql?.addEventListener?.('change', onOrientationChange);

    return () => {
      window.removeEventListener('resize', evaluate);
      window.removeEventListener('orientationchange', onOrientationChange);
      screen.orientation?.removeEventListener?.('change', onOrientationChange);
      mql?.removeEventListener?.('change', onOrientationChange);
    };
  }, [evaluate]);

  // Keep best-effort orientation lock active when already in fullscreen mobile landscape
  useEffect(() => {
    if (!portraitBlocked && isMobileDevice() && document.fullscreenElement) {
      void tryForceLandscape();
    }
  }, [portraitBlocked]);

  if (!portraitBlocked) {
    return null;
  }

  const handleRequestLandscape = async () => {
    soundEngine.unlock();
    const locked = await tryForceLandscape();
    window.setTimeout(() => {
      const stillBlocked = isMobilePortraitViewport();
      setPortraitBlocked(stillBlocked);
      if (stillBlocked && !locked) {
        setLockAttemptedFailed(true);
      }
    }, 180);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rotate-landscape-title"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center overflow-hidden bg-[#040406] px-6 text-center text-white select-none"
    >
      <div className="pointer-events-none absolute inset-0">
        <StaticOverlay opacity={0.26} />
      </div>
      <div className="pointer-events-none absolute inset-0 crt-scanlines" />
      <div className="pointer-events-none absolute inset-0 crt-vignette" />

      <div className="relative z-10 flex max-w-sm flex-col items-center gap-6">
        {/* Animated Phone-to-Landscape SVG Icon */}
        <div
          aria-hidden="true"
          className="relative flex h-32 w-32 items-center justify-center"
        >
          <div className="animate-rotate-landscape relative flex items-center justify-center">
            <svg
              viewBox="0 0 96 96"
              className="h-24 w-24 text-white drop-shadow-[0_0_18px_rgba(220,38,38,0.35)]"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Phone chassis */}
              <rect
                x="28"
                y="12"
                width="40"
                height="72"
                rx="7"
                fill="#0b0d12"
                stroke="#f2f4f7"
                strokeWidth="3"
              />
              {/* Inner CRT security feed frame */}
              <rect
                x="33"
                y="21"
                width="30"
                height="50"
                rx="2"
                fill="#18080a"
                stroke="#dc2626"
                strokeWidth="1.75"
              />
              {/* Speaker notch & home indicator */}
              <line x1="43" y1="16.5" x2="53" y2="16.5" stroke="#9aa3b2" strokeWidth="2" strokeLinecap="round" />
              <circle cx="48" cy="77.5" r="2.2" fill="#9aa3b2" />
              {/* Eyes glowing inside phone screen */}
              <circle cx="42" cy="43" r="2.2" fill="#ef4444" />
              <circle cx="54" cy="43" r="2.2" fill="#ef4444" />
            </svg>
          </div>
          <RotateCw
            className="absolute -right-1 top-2 h-6 w-6 text-[#dc2626]"
            strokeWidth={2.5}
          />
        </div>

        <div className="space-y-2.5">
          <p className="font-mono text-xs uppercase tracking-[0.24em] text-[#dc2626]">
            Landscape Mode Required
          </p>
          <h2
            id="rotate-landscape-title"
            className="font-[var(--font-display)] text-3xl font-bold uppercase tracking-[0.08em] text-white [text-wrap:balance]"
          >
            Rotate Your Device
          </h2>
          <p className="text-sm leading-relaxed text-[#b8bfcc]">
            Turn your phone sideways into landscape orientation to monitor security cameras and reach both hallway door panels.
          </p>
        </div>

        {canTryOrientationLock && (
          <button
            type="button"
            onClick={() => void handleRequestLandscape()}
            className="inline-flex min-h-[44px] items-center justify-center gap-2.5 rounded-md bg-white px-6 font-[var(--font-display)] text-base font-bold uppercase tracking-[0.12em] text-[#0b0d12] transition-colors hover:bg-[#e7ebf2] active:scale-[0.98] cursor-pointer"
          >
            <Maximize2 className="h-4 w-4" aria-hidden="true" />
            <span>Switch to Landscape</span>
          </button>
        )}

        {lockAttemptedFailed && (
          <p className="font-mono text-xs leading-relaxed text-[#fca5a5]">
            Auto-rotation is locked by your browser. Please turn your device physically to landscape.
          </p>
        )}
      </div>
    </div>
  );
}

import { FlipHorizontal2, Loader2, ZoomIn, ZoomOut } from 'lucide-react';
import { useEffect, useState } from 'react';
import { BACKDROP_OPTIONS, type BackdropOption, type GameAsset } from '../data/assets';
import type { ProcessedAssetResult } from '../utils/canvasExport';

export type MotionMode = 'static' | 'idle' | 'alert';

interface StagePreviewProps {
  asset: GameAsset;
  processed: ProcessedAssetResult | null;
  isProcessing: boolean;
  error: string | null;
  backdrop: BackdropOption;
  onBackdropChange: (backdrop: BackdropOption) => void;
  motionMode: MotionMode;
  onMotionModeChange: (mode: MotionMode) => void;
  flipped: boolean;
  onToggleFlip: () => void;
}

export function StagePreview({
  asset,
  processed,
  isProcessing,
  error,
  backdrop,
  onBackdropChange,
  motionMode,
  onMotionModeChange,
  flipped,
  onToggleFlip,
}: StagePreviewProps) {
  const [zoom, setZoom] = useState<1 | 1.25 | 1.5>(1);
  const [imgFailed, setImgFailed] = useState(false);

  const displaySrc = processed?.dataUrl ?? asset.src;

  useEffect(() => {
    setImgFailed(false);
  }, [displaySrc]);
  const motionClass =
    motionMode === 'idle'
      ? 'animate-sprite-idle'
      : motionMode === 'alert'
      ? 'animate-sprite-alert'
      : '';

  const cycleZoom = (direction: 'in' | 'out') => {
    if (direction === 'in') {
      setZoom((prev) => (prev === 1 ? 1.25 : 1.5));
    } else {
      setZoom((prev) => (prev === 1.5 ? 1.25 : 1));
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <div
        className={`relative flex min-h-[460px] lg:min-h-[580px] w-full items-center justify-center overflow-hidden rounded-xl border border-[#e2e5ea] transition-colors duration-200 ${backdrop.stageClass}`}
      >
        {isProcessing && (
          <div className="absolute right-4 top-4 z-10 inline-flex items-center gap-2 rounded-md bg-white/90 px-3 py-1.5 text-xs font-medium text-[#181a1f] shadow-sm">
            <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
            <span>Updating cutout</span>
          </div>
        )}

        {error ? (
          <div className="max-w-md rounded-lg bg-white/95 p-6 text-center text-sm text-[#181a1f] shadow-sm">
            <p className="font-semibold text-[#c81e1e]">Preview error</p>
            <p className="mt-1 text-[#525866]">{error}</p>
          </div>
        ) : imgFailed ? (
          <div className="flex flex-col items-center justify-center gap-2 p-8 text-center">
            <span className="text-sm font-semibold text-[#181a1f]">{asset.label}</span>
            <span className="text-xs text-[#525866]">Asset preview could not load.</span>
          </div>
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-6 sm:p-10 transition-transform duration-200 ease-out"
            style={{
              transform: `scale(${zoom})`,
            }}
          >
            <div
              className={`flex items-center justify-center transition-transform duration-200 ${
                flipped ? '-scale-x-100' : 'scale-x-100'
              }`}
            >
              <img
                key={`${asset.id}-${displaySrc.slice(0, 48)}`}
                src={displaySrc}
                alt={`${asset.label} — cel-shaded animatronic bear with boy face inside the mouth`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className={`max-h-[420px] lg:max-h-[500px] w-auto object-contain select-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.22)] ${motionClass}`}
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#e2e5ea] pb-4">
        <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Preview backdrop">
          <span className="mr-1 text-xs font-medium text-[#525866]">Stage</span>
          {BACKDROP_OPTIONS.map((option) => {
            const active = option.id === backdrop.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => onBackdropChange(option)}
                title={`Preview on ${option.label}`}
                aria-pressed={active}
                className={`inline-flex h-9 items-center gap-2 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c81e1e] ${
                  active
                    ? 'bg-[#181a1f] text-white'
                    : 'bg-white text-[#3c414d] border border-[#e2e5ea] hover:border-[#b8bec9]'
                }`}
              >
                <span
                  className={`h-3.5 w-3.5 rounded-sm shrink-0 ${option.swatchClass}`}
                  aria-hidden="true"
                />
                <span className="hidden sm:inline">{option.label}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            className="inline-flex items-center rounded-lg bg-[#e9ecf0] p-1"
            role="group"
            aria-label="Sprite animation preview"
          >
            {(
              [
                { id: 'static', label: 'Static' },
                { id: 'idle', label: 'Idle Bob' },
                { id: 'alert', label: 'Alert' },
              ] as Array<{ id: MotionMode; label: string }>
            ).map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => onMotionModeChange(mode.id)}
                className={`h-7 rounded-md px-2.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  motionMode === mode.id
                    ? 'bg-white text-[#181a1f] shadow-sm'
                    : 'text-[#525866] hover:text-[#181a1f]'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onToggleFlip}
            aria-pressed={flipped}
            title="Flip horizontally"
            className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c81e1e] ${
              flipped
                ? 'bg-[#181a1f] text-white'
                : 'bg-white text-[#3c414d] border border-[#e2e5ea] hover:border-[#b8bec9]'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Flip</span>
          </button>

          <div className="inline-flex items-center overflow-hidden rounded-lg border border-[#e2e5ea] bg-white">
            <button
              type="button"
              onClick={() => cycleZoom('out')}
              disabled={zoom === 1}
              aria-label="Zoom out"
              className="inline-flex h-9 w-9 items-center justify-center text-[#3c414d] hover:bg-[#f4f5f7] disabled:opacity-40 cursor-pointer"
            >
              <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="min-w-[44px] border-x border-[#e2e5ea] px-1.5 text-center font-mono text-xs tabular-nums text-[#181a1f]">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => cycleZoom('in')}
              disabled={zoom === 1.5}
              aria-label="Zoom in"
              className="inline-flex h-9 w-9 items-center justify-center text-[#3c414d] hover:bg-[#f4f5f7] disabled:opacity-40 cursor-pointer"
            >
              <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#525866]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-[#181a1f]">{asset.label}</span>
          <span aria-hidden="true">·</span>
          <span>{asset.role}</span>
          <span aria-hidden="true">·</span>
          <span>Cel-shaded 2D asset</span>
        </div>
        {processed && (
          <div className="flex items-center gap-2 font-mono tabular-nums">
            <span>
              {processed.width} × {processed.height} px
            </span>
            {processed.transparentPercent > 0 && (
              <>
                <span aria-hidden="true">·</span>
                <span>{processed.transparentPercent}% transparent</span>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

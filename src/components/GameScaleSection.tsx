import { GAME_ASSETS } from '../data/assets';

interface GameScaleSectionProps {
  activePortraitSrc: string | null;
  activeSpriteSrc: string | null;
}

export function GameScaleSection({ activePortraitSrc, activeSpriteSrc }: GameScaleSectionProps) {
  const portraitSrc = activePortraitSrc ?? GAME_ASSETS.find((a) => a.id === 'jumpscare-bear')?.src ?? '';
  const spriteSrc = activeSpriteSrc ?? GAME_ASSETS.find((a) => a.id === 'bear-rust')?.src ?? '';

  return (
    <section id="game-scale" className="scroll-mt-20 border-t border-[#e2e5ea] bg-white py-16">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#181a1f] [text-wrap:balance]">
            In-game readability test
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#525866]">
            Check how the heavy cel-shaded outlines hold up at HUD icon, dialogue box, and party portrait dimensions.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-6 rounded-xl border border-[#e2e5ea] bg-[#14171d] p-6 text-white">
            <div className="flex items-center justify-between text-xs text-[#9ca3b0]">
              <span>Dialogue Box Mockup</span>
              <span className="font-mono tabular-nums">Portrait 96 × 96 px</span>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5 rounded-lg border border-[#2a2f3a] bg-[#1d212b] p-5">
              <div className="h-24 w-24 shrink-0 overflow-hidden rounded-lg border-2 border-[#c81e1e] bg-[#261419]">
                <img
                  src={portraitSrc}
                  alt="Dialogue avatar preview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center gap-2 text-xs text-[#b5bcc9]">
                  <span className="font-semibold text-white">Dustin (Bearsuit)</span>
                  <span aria-hidden="true">·</span>
                  <span>Hallway Stage</span>
                </div>
                <p className="text-sm leading-relaxed text-[#e2e5ec]">
                  “Relax, the red eyes are just part of the mask. Grab the flashlight and check the left corridor before the timer hits zero.”
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#262b36] pt-4">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 overflow-hidden rounded-md border border-[#343b49] bg-[#20242f]">
                  <img
                    src={portraitSrc}
                    alt="48px HUD avatar preview"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-semibold text-white">HUD Status Slot</span>
                  <div className="h-2 w-32 overflow-hidden rounded-sm bg-[#2c313d]">
                    <div className="h-full w-[82%] bg-[#c81e1e]" />
                  </div>
                  <span className="font-mono text-[11px] tabular-nums text-[#9ca3b0]">
                    HP 82 / 100 · READY
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="h-10 w-10 overflow-hidden rounded-full border border-[#343b49] bg-[#20242f]">
                  <img
                    src={portraitSrc}
                    alt="40px minimap marker"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="font-mono text-xs tabular-nums text-[#9ca3b0]">40 px token</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between gap-6 rounded-xl border border-[#e2e5ea] bg-[#f4f5f7] p-6">
            <div className="flex items-center justify-between text-xs text-[#525866]">
              <span>Sprite Silhouette Strip</span>
              <span className="font-mono tabular-nums">64 · 128 · 180 px</span>
            </div>

            <div className="flex items-end justify-around gap-4 py-4">
              {[
                { size: 64, label: '64 px' },
                { size: 120, label: '120 px' },
                { size: 176, label: '176 px' },
              ].map((entry) => (
                <div key={entry.size} className="flex flex-col items-center gap-2">
                  <div
                    className="flex items-end justify-center"
                    style={{ height: `${entry.size}px` }}
                  >
                    <img
                      src={spriteSrc}
                      alt={`Sprite scaled to ${entry.label}`}
                      referrerPolicy="no-referrer"
                      className="h-full w-auto object-contain drop-shadow-[0_6px_10px_rgba(0,0,0,0.18)]"
                    />
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#525866]">
                    {entry.label}
                  </span>
                </div>
              ))}
            </div>

            <p className="text-xs leading-relaxed text-[#525866]">
              Consistent heavy outer ink weight preserves the bear ears, open jaw silhouette, and chest cavity at small 2D engine resolutions.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

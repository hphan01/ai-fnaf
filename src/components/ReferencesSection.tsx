import { ArrowRight } from 'lucide-react';
import { REFERENCE_IMAGES, type GameAsset } from '../data/assets';

interface ReferencesSectionProps {
  selectedAsset: GameAsset;
  processedSrc: string | null;
}

export function ReferencesSection({ selectedAsset, processedSrc }: ReferencesSectionProps) {
  return (
    <section id="references" className="scroll-mt-20 border-t border-[#e2e5ea] py-16">
      <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
        <div className="mb-10 max-w-2xl">
          <h2 className="font-[var(--font-display)] text-2xl sm:text-3xl font-bold tracking-tight text-[#181a1f] [text-wrap:balance]">
            Source merge comparison
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[#525866]">
            Side-by-side view of your two original reference images combined into the cel-shaded {selectedAsset.label.toLowerCase()}.
          </p>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-[1fr_1fr_auto_1.2fr]">
          {REFERENCE_IMAGES.map((ref) => (
            <figure
              key={ref.id}
              className="flex flex-col overflow-hidden rounded-xl border border-[#e2e5ea] bg-white"
            >
              <div className="flex h-72 items-center justify-center bg-[#eef0f3] p-4">
                <img
                  src={ref.src}
                  alt={ref.label}
                  referrerPolicy="no-referrer"
                  className="max-h-full w-auto rounded object-contain"
                />
              </div>
              <figcaption className="flex flex-1 flex-col gap-1 border-t border-[#eceef2] p-4">
                <span className="text-sm font-semibold text-[#181a1f]">{ref.label}</span>
                <span className="text-xs leading-relaxed text-[#525866]">{ref.caption}</span>
              </figcaption>
            </figure>
          ))}

          <div className="hidden md:flex items-center justify-center text-[#8e95a3]" aria-hidden="true">
            <ArrowRight className="h-6 w-6" />
          </div>

          <figure className="flex flex-col overflow-hidden rounded-xl border border-[#181a1f] bg-white">
            <div className="checker-bg flex h-72 items-center justify-center p-4">
              <img
                src={processedSrc ?? selectedAsset.src}
                alt={`Merged ${selectedAsset.label}`}
                referrerPolicy="no-referrer"
                className="max-h-full w-auto object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.2)]"
              />
            </div>
            <figcaption className="flex flex-1 flex-col gap-1 border-t border-[#eceef2] p-4">
              <span className="text-sm font-semibold text-[#181a1f]">
                Result · {selectedAsset.label}
              </span>
              <span className="text-xs leading-relaxed text-[#525866]">
                Bold tapered ink outlines, flat stepped shading, and recognizable likeness integrated inside the open jaws.
              </span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

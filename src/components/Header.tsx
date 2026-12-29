import { Download } from 'lucide-react';

interface HeaderProps {
  onDownload: () => void;
  isExporting: boolean;
}

export function Header({ onDownload, isExporting }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e2e5ea] bg-[#ffffff]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-8">
        <a
          href="#preview"
          className="font-[var(--font-display)] text-lg font-bold tracking-tight text-[#181a1f] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c81e1e]"
        >
          Bearsuit Assets
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#525866]"
        >
          <a
            href="#preview"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#181a1f] hover:underline underline-offset-4 transition-colors"
          >
            Preview
          </a>
          <a
            href="#variants"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#181a1f] hover:underline underline-offset-4 transition-colors"
          >
            Variants
          </a>
          <a
            href="#references"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#181a1f] hover:underline underline-offset-4 transition-colors"
          >
            References
          </a>
          <a
            href="#game-scale"
            className="whitespace-nowrap shrink-0 py-1 hover:text-[#181a1f] hover:underline underline-offset-4 transition-colors"
          >
            In-Game Scale
          </a>
        </nav>

        <button
          type="button"
          onClick={onDownload}
          disabled={isExporting}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#181a1f] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#2a2e38] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c81e1e]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isExporting ? 'Exporting...' : 'Download PNG'}</span>
        </button>
      </div>
    </header>
  );
}

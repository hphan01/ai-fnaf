import { Download, RotateCcw } from 'lucide-react';
import { GAME_ASSETS, type GameAsset } from '../data/assets';
import type { ProcessedAssetResult } from '../utils/canvasExport';

export type ExportSizeOption = 'original' | '1024' | '512' | '256';

interface InspectorPanelProps {
  selectedAsset: GameAsset;
  onSelectAsset: (asset: GameAsset) => void;
  removeBackground: boolean;
  onToggleRemoveBackground: (value: boolean) => void;
  tolerance: number;
  onToleranceChange: (value: number) => void;
  trimWhiteHalo: boolean;
  onToggleTrimWhiteHalo: (value: boolean) => void;
  cropToContent: boolean;
  onToggleCropToContent: (value: boolean) => void;
  exportSize: ExportSizeOption;
  onExportSizeChange: (size: ExportSizeOption) => void;
  processed: ProcessedAssetResult | null;
  onDownloadPng: () => void;
  onDownloadOriginal: () => void;
  onResetDefaults: () => void;
  isExporting: boolean;
}

export function InspectorPanel({
  selectedAsset,
  onSelectAsset,
  removeBackground,
  onToggleRemoveBackground,
  tolerance,
  onToleranceChange,
  trimWhiteHalo,
  onToggleTrimWhiteHalo,
  cropToContent,
  onToggleCropToContent,
  exportSize,
  onExportSizeChange,
  processed,
  onDownloadPng,
  onDownloadOriginal,
  onResetDefaults,
  isExporting,
}: InspectorPanelProps) {
  return (
    <aside className="flex flex-col gap-6 rounded-xl border border-[#e2e5ea] bg-white p-6">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#181a1f]">Asset Variant</h2>
          <span className="font-mono text-xs tabular-nums text-[#525866]">
            {GAME_ASSETS.findIndex((a) => a.id === selectedAsset.id) + 1} / {GAME_ASSETS.length}
          </span>
        </div>

        <div
          className="grid max-h-[268px] grid-cols-3 gap-2 overflow-y-auto pr-1"
          role="tablist"
          aria-label="Select asset variant"
        >
          {GAME_ASSETS.map((item) => {
            const active = item.id === selectedAsset.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectAsset(item)}
                className={`flex flex-col items-center gap-1.5 rounded-lg p-2 text-center transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c81e1e] ${
                  active
                    ? 'bg-[#f4f5f7] ring-1 ring-[#181a1f]'
                    : 'bg-white border border-[#e2e5ea] hover:border-[#b8bec9]'
                }`}
              >
                <div className="flex h-16 w-full items-center justify-center overflow-hidden rounded bg-[#14171d]">
                  <img
                    src={item.src}
                    alt={item.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-contain"
                  />
                </div>
                <span className="max-w-full truncate text-[11px] font-medium text-[#181a1f]">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs leading-relaxed text-[#525866]">{selectedAsset.description}</p>
      </div>

      <hr className="border-[#eceef2]" />

      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#181a1f]">Cutout Settings</h2>
          <button
            type="button"
            onClick={onResetDefaults}
            className="inline-flex items-center gap-1 text-xs font-medium text-[#525866] hover:text-[#181a1f] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <label className="flex min-h-[40px] items-center justify-between gap-3 cursor-pointer">
          <span className="text-sm text-[#181a1f]">Remove outer background</span>
          <input
            type="checkbox"
            checked={removeBackground}
            onChange={(e) => onToggleRemoveBackground(e.target.checked)}
            className="h-4 w-4 accent-[#c81e1e] cursor-pointer"
          />
        </label>

        <div className={`flex flex-col gap-2 ${removeBackground ? '' : 'opacity-45 pointer-events-none'}`}>
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="tolerance-slider" className="font-medium text-[#3c414d]">
              Edge tolerance
            </label>
            <span className="font-mono tabular-nums text-[#181a1f]">{tolerance}</span>
          </div>
          <input
            id="tolerance-slider"
            type="range"
            min={10}
            max={75}
            step={1}
            value={tolerance}
            onChange={(e) => onToleranceChange(Number(e.target.value))}
            className="h-1.5 w-full cursor-pointer appearance-none rounded-lg bg-[#dfe3e8] accent-[#c81e1e]"
          />
          <p className="text-[11px] leading-snug text-[#687080]">
            Flood-fills from the outer edge and stops at the black ink outline so interior grays and facial tones stay intact.
          </p>
        </div>

        <label
          className={`flex min-h-[40px] items-center justify-between gap-3 cursor-pointer ${
            removeBackground ? '' : 'opacity-45 pointer-events-none'
          }`}
        >
          <span className="text-sm text-[#181a1f]">Trim white sticker rim</span>
          <input
            type="checkbox"
            checked={trimWhiteHalo}
            onChange={(e) => onToggleTrimWhiteHalo(e.target.checked)}
            className="h-4 w-4 accent-[#c81e1e] cursor-pointer"
          />
        </label>

        <label
          className={`flex min-h-[40px] items-center justify-between gap-3 cursor-pointer ${
            removeBackground ? '' : 'opacity-45 pointer-events-none'
          }`}
        >
          <span className="text-sm text-[#181a1f]">Auto-crop empty margins</span>
          <input
            type="checkbox"
            checked={cropToContent}
            onChange={(e) => onToggleCropToContent(e.target.checked)}
            className="h-4 w-4 accent-[#c81e1e] cursor-pointer"
          />
        </label>
      </div>

      <hr className="border-[#eceef2]" />

      <div className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-[#181a1f]">Export Size</h2>
        <div
          className="grid grid-cols-4 gap-1 rounded-lg bg-[#f0f2f5] p-1"
          role="group"
          aria-label="Export maximum resolution"
        >
          {(
            [
              { id: 'original', label: 'Max' },
              { id: '1024', label: '1024' },
              { id: '512', label: '512' },
              { id: '256', label: '256' },
            ] as Array<{ id: ExportSizeOption; label: string }>
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => onExportSizeChange(opt.id)}
              className={`h-8 rounded-md text-xs font-mono tabular-nums font-medium whitespace-nowrap transition-colors cursor-pointer ${
                exportSize === opt.id
                  ? 'bg-white text-[#181a1f] shadow-sm'
                  : 'text-[#525866] hover:text-[#181a1f]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-[#525866]">
          <span>Output dimensions</span>
          <span className="font-mono tabular-nums text-[#181a1f]">
            {processed ? `${processed.width} × ${processed.height} px` : 'Calculating...'}
          </span>
        </div>

        <div className="flex flex-col gap-2 pt-1">
          <button
            type="button"
            onClick={onDownloadPng}
            disabled={isExporting || !processed}
            className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#181a1f] px-4 text-sm font-medium text-white hover:bg-[#2a2e38] disabled:opacity-60 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c81e1e]"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>
              {removeBackground ? 'Download Transparent PNG' : 'Download Flat PNG'}
            </span>
          </button>

          <button
            type="button"
            onClick={onDownloadOriginal}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg border border-[#e2e5ea] bg-white px-4 text-xs font-medium text-[#3c414d] hover:border-[#b8bec9] hover:text-[#181a1f] transition-colors cursor-pointer"
          >
            {selectedAsset.src.toLowerCase().endsWith('.png')
              ? 'Download Original PNG'
              : selectedAsset.src.toLowerCase().endsWith('.ico')
              ? 'Download Original ICO'
              : 'Download Original JPG'}
          </button>
        </div>
      </div>
    </aside>
  );
}

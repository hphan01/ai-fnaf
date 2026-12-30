import { ArrowLeft } from 'lucide-react';
import { useEffect, useState } from 'react';
import { GameScaleSection } from './GameScaleSection';
import { Header } from './Header';
import { InspectorPanel, type ExportSizeOption } from './InspectorPanel';
import { ReferencesSection } from './ReferencesSection';
import { StagePreview, type MotionMode } from './StagePreview';
import {
  ASSET_CATEGORIES,
  BACKDROP_OPTIONS,
  GAME_ASSETS,
  type AssetCategory,
  type BackdropOption,
  type GameAsset,
} from '../data/assets';
import {
  processGameAsset,
  triggerDownload,
  type ProcessedAssetResult,
} from '../utils/canvasExport';

const DEFAULT_TOLERANCE = 30;

interface AssetStudioProps {
  onBackToGame: () => void;
}

export function AssetStudio({ onBackToGame }: AssetStudioProps) {
  const [selectedAsset, setSelectedAsset] = useState<GameAsset>(GAME_ASSETS[0]);
  const [activeCategory, setActiveCategory] = useState<'all' | AssetCategory>('all');
  const [backdrop, setBackdrop] = useState<BackdropOption>(BACKDROP_OPTIONS[0]);
  const [motionMode, setMotionMode] = useState<MotionMode>('static');
  const [flipped, setFlipped] = useState(false);

  const [removeBackground, setRemoveBackground] = useState(true);
  const [tolerance, setTolerance] = useState(DEFAULT_TOLERANCE);
  const [trimWhiteHalo, setTrimWhiteHalo] = useState(false);
  const [cropToContent, setCropToContent] = useState(true);
  const [exportSize, setExportSize] = useState<ExportSizeOption>('original');

  const [processed, setProcessed] = useState<ProcessedAssetResult | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processError, setProcessError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [portraitCutout, setPortraitCutout] = useState<string | null>(null);
  const [poseCutout, setPoseCutout] = useState<string | null>(null);

  const filteredAssets =
    activeCategory === 'all'
      ? GAME_ASSETS
      : GAME_ASSETS.filter((asset) => asset.category === activeCategory);

  useEffect(() => {
    let cancelled = false;
    setIsProcessing(true);
    setProcessError(null);

    const maxDim = exportSize === 'original' ? undefined : Number(exportSize);

    const timer = window.setTimeout(() => {
      processGameAsset(selectedAsset.src, {
        removeBackground,
        tolerance,
        trimWhiteHalo,
        cropToContent,
        maxDimension: maxDim,
      })
        .then((result) => {
          if (!cancelled) {
            setProcessed(result);
            setIsProcessing(false);
          }
        })
        .catch((err: unknown) => {
          if (!cancelled) {
            setProcessError(err instanceof Error ? err.message : 'Failed to process image');
            setIsProcessing(false);
          }
        });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [selectedAsset, removeBackground, tolerance, trimWhiteHalo, cropToContent, exportSize]);

  useEffect(() => {
    const portraitAsset = GAME_ASSETS.find((a) => a.id === 'portrait');
    if (portraitAsset) {
      processGameAsset(portraitAsset.src, {
        removeBackground: true,
        tolerance: 28,
        trimWhiteHalo: false,
        cropToContent: false,
        maxDimension: 512,
      })
        .then((res) => setPortraitCutout(res.dataUrl))
        .catch(() => setPortraitCutout(null));
    }

    const poseAsset = GAME_ASSETS.find((a) => a.id === 'bunny-indigo');
    if (poseAsset) {
      processGameAsset(poseAsset.src, {
        removeBackground: true,
        tolerance: 30,
        trimWhiteHalo: false,
        cropToContent: true,
        maxDimension: 512,
      })
        .then((res) => setPoseCutout(res.dataUrl))
        .catch(() => setPoseCutout(null));
    }
  }, []);

  const handleSelectAsset = (asset: GameAsset) => {
    setSelectedAsset(asset);
    setTrimWhiteHalo(false);
    const keepBackdrop = Boolean(asset.preserveBackdrop || asset.id.startsWith('jumpscare-'));
    setRemoveBackground(!keepBackdrop);
    setCropToContent(!keepBackdrop);
  };

  const handleResetDefaults = () => {
    const keepBackdrop = Boolean(
      selectedAsset.preserveBackdrop || selectedAsset.id.startsWith('jumpscare-')
    );
    setRemoveBackground(!keepBackdrop);
    setTolerance(DEFAULT_TOLERANCE);
    setTrimWhiteHalo(false);
    setCropToContent(!keepBackdrop);
    setExportSize('original');
    setFlipped(false);
    setMotionMode('static');
  };

  const handleDownloadPng = async () => {
    setIsExporting(true);
    try {
      const maxDim = exportSize === 'original' ? undefined : Number(exportSize);
      const result = await processGameAsset(selectedAsset.src, {
        removeBackground,
        tolerance,
        trimWhiteHalo,
        cropToContent,
        maxDimension: maxDim,
      });
      const sizeSuffix = exportSize === 'original' ? 'full' : `${exportSize}px`;
      const modeSuffix = removeBackground ? 'transparent' : 'flat';
      triggerDownload(
        result.dataUrl,
        `${selectedAsset.filename}-${modeSuffix}-${sizeSuffix}.png`
      );
    } catch {
      setProcessError('Could not generate the PNG export file.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadOriginal = () => {
    const lower = selectedAsset.src.toLowerCase();
    const ext = lower.endsWith('.png') ? 'png' : lower.endsWith('.ico') ? 'ico' : 'jpg';
    triggerDownload(selectedAsset.src, `${selectedAsset.filename}-original.${ext}`);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f5f7] text-[#181a1f]">
      <Header onDownload={handleDownloadPng} isExporting={isExporting} />

      <main className="flex-1">
        <section id="preview" className="mx-auto max-w-[1280px] px-6 py-10 lg:px-8 lg:py-12">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-col gap-2 max-w-2xl">
              <button
                type="button"
                onClick={onBackToGame}
                className="mb-1 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-[#525866] hover:text-[#181a1f] cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back to game</span>
              </button>
              <h1 className="font-[var(--font-display)] text-[clamp(1.9rem,3.4vw,2.75rem)] font-bold uppercase leading-tight tracking-tight text-[#181a1f]">
                All suits &amp; game assets
              </h1>
              <p className="text-[15px] leading-relaxed text-[#525866]">
                Browse all {GAME_ASSETS.length} sprites, PNG cutouts, jumpscares, office scenes, CCTV camera feeds, favicons, and share banners used in Five Nights of Dustin.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_360px] items-start">
            <StagePreview
              asset={selectedAsset}
              processed={processed}
              isProcessing={isProcessing}
              error={processError}
              backdrop={backdrop}
              onBackdropChange={setBackdrop}
              motionMode={motionMode}
              onMotionModeChange={setMotionMode}
              flipped={flipped}
              onToggleFlip={() => setFlipped((f) => !f)}
            />

            <InspectorPanel
              selectedAsset={selectedAsset}
              onSelectAsset={handleSelectAsset}
              removeBackground={removeBackground}
              onToggleRemoveBackground={setRemoveBackground}
              tolerance={tolerance}
              onToleranceChange={setTolerance}
              trimWhiteHalo={trimWhiteHalo}
              onToggleTrimWhiteHalo={setTrimWhiteHalo}
              cropToContent={cropToContent}
              onToggleCropToContent={setCropToContent}
              exportSize={exportSize}
              onExportSizeChange={setExportSize}
              processed={processed}
              onDownloadPng={handleDownloadPng}
              onDownloadOriginal={handleDownloadOriginal}
              onResetDefaults={handleResetDefaults}
              isExporting={isExporting}
            />
          </div>
        </section>

        <section id="variants" className="scroll-mt-20 border-t border-[#e2e5ea] bg-white py-16">
          <div className="mx-auto max-w-[1280px] px-6 lg:px-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-[var(--font-display)] text-2xl font-bold tracking-tight text-[#181a1f]">
                  Full Asset Gallery
                </h2>
                <p className="mt-1 text-sm text-[#525866]">
                  Showing {filteredAssets.length} of {GAME_ASSETS.length} game assets. Click any item to inspect or download.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter asset category">
                {ASSET_CATEGORIES.map((cat) => {
                  const count =
                    cat.id === 'all'
                      ? GAME_ASSETS.length
                      : GAME_ASSETS.filter((a) => a.category === cat.id).length;
                  const active = activeCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#181a1f] text-white'
                          : 'border border-[#e2e5ea] bg-[#f8f9fb] text-[#3c414d] hover:border-[#b8bec9] hover:text-[#181a1f]'
                      }`}
                    >
                      <span>{cat.label}</span>
                      <span className={`font-mono text-[11px] tabular-nums ${active ? 'text-white/75' : 'text-[#687080]'}`}>
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
              {filteredAssets.map((item) => {
                const active = item.id === selectedAsset.id;
                const isCutout = item.category === 'cutouts';
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      handleSelectAsset(item);
                      document.getElementById('preview')?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className={`group flex flex-col overflow-hidden rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#181a1f] bg-[#f8f9fb]'
                        : 'border-[#e2e5ea] bg-white hover:border-[#b8bec9]'
                    }`}
                  >
                    <div
                      className={`flex h-72 w-full items-center justify-center p-4 overflow-hidden ${
                        isCutout
                          ? 'checker-bg'
                          : item.category === 'branding' || item.category === 'jumpscares'
                          ? 'bg-[#0b0d12]'
                          : 'bg-[#e8eaed]'
                      }`}
                    >
                      <img
                        src={item.src}
                        alt={item.label}
                        referrerPolicy="no-referrer"
                        className="max-h-full w-auto object-contain transition-transform duration-200 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="flex flex-1 flex-col gap-1.5 p-5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-semibold text-[#181a1f]">{item.label}</span>
                        <span className="text-xs text-[#525866] font-mono tabular-nums">
                          {item.aspect}
                        </span>
                      </div>
                      <span className="text-xs text-[#525866]">
                        {item.role} · {item.recommendedSizes}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <ReferencesSection
          selectedAsset={selectedAsset}
          processedSrc={processed?.dataUrl ?? null}
        />

        <GameScaleSection
          activePortraitSrc={selectedAsset.id === 'portrait' && processed ? processed.dataUrl : portraitCutout}
          activeSpriteSrc={selectedAsset.id !== 'portrait' && processed ? processed.dataUrl : poseCutout}
        />
      </main>
    </div>
  );
}

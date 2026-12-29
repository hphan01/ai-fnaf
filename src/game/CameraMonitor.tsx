import { Volume2 } from 'lucide-react';
import { CAMERAS, CAMERA_BY_ID } from './constants';
import { RoboticSuit } from './RoboticSuit';
import { StaticOverlay } from './StaticOverlay';
import type { AnimatronicLocations, CamId, CutoutSet } from './types';

interface CameraMonitorProps {
  activeCam: CamId;
  onSelectCam: (cam: CamId) => void;
  locations: AnimatronicLocations;
  cutouts: CutoutSet;
  glitchBurst: boolean;
}

export function CameraMonitor({
  activeCam,
  onSelectCam,
  locations,
  cutouts,
  glitchBurst,
}: CameraMonitorProps) {
  const cam = CAMERA_BY_ID[activeCam];
  const dustinHere = locations.dustin === activeCam;
  const stalkerHere = locations.stalker === activeCam;
  const chickenHere = locations.chicken === activeCam;
  const watcherSprintHere = activeCam === '2A' && locations.watcherSprinting;

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#040507] select-none">
      {/* Camera Feed Layer */}
      {cam.audioOnly ? (
        <div className="flex h-full w-full flex-col items-center justify-center bg-[#060709] text-center px-6">
          <Volume2 className="mb-3 h-10 w-10 text-[#d0d6e2]/70 animate-pulse" aria-hidden="true" />
          <p className="font-[var(--font-display)] text-3xl sm:text-4xl tracking-[0.14em] text-white/90">
            - CAMERA DISABLED -
          </p>
          <p className="mt-2 font-mono text-sm tracking-[0.2em] text-[#a5aebf]">
            AUDIO ONLY
          </p>
          {(dustinHere || stalkerHere || chickenHere) && (
            <p className="mt-4 font-mono text-xs tracking-wider text-[#f87171]">
              [ METALLIC CLATTER DETECTED ]
            </p>
          )}
        </div>
      ) : (
        <div className="absolute inset-0 overflow-hidden">
          <div className="h-full w-[108%] -ml-[4%] animate-cam-pan">
            <img
              src={cam.src}
              alt={`${cam.shortLabel} ${cam.name}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover ${cam.transformClass ?? ''} ${
                cam.filterClass ?? ''
              }`}
            />

            {/* Pirate Cove "OUT OF ORDER" sign + Cove Watcher stage progression */}
            {cam.isPirateCove && (
              <>
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-[8%] top-[33%] z-10 w-[17%] rotate-[-2deg] text-center font-[var(--font-display)] text-xs sm:text-sm md:text-base font-bold leading-tight tracking-wider text-[#1e1a18]/90 drop-shadow-[0_1px_0_rgba(255,255,255,0.2)]"
                >
                  <div>OUT OF</div>
                  <div>ORDER</div>
                  <div className="mt-1 font-mono text-[10px] font-medium">
                    {locations.watcherStage === 0
                      ? 'CURTAIN CLOSED'
                      : locations.watcherStage === 1
                      ? 'CHECK CAM'
                      : locations.watcherStage === 2
                      ? 'ALMOST OUT'
                      : "IT'S ME"}
                  </div>
                </div>

                {/* Crimson Fox peeking stiffly from behind Pirate Cove curtains */}
                {locations.watcherStage === 1 && (
                  <RoboticSuit
                    src={cutouts.foxCrimson}
                    alt="Crimson Fox peeking from behind Pirate Cove curtains"
                    species="bear"
                    variant="fox-crimson"
                    servoDelaySec={-2.5}
                    className="pointer-events-none absolute left-[38%] top-[24%] h-[44%] w-[24%]"
                    imgClassName="opacity-84 brightness-[0.58] contrast-[1.35] drop-shadow-[0_0_16px_rgba(255,20,20,0.5)]"
                  />
                )}
                {locations.watcherStage === 2 && (
                  <RoboticSuit
                    src={cutouts.foxCrimson}
                    alt="Crimson Fox stepping out of Pirate Cove"
                    species="bear"
                    variant="fox-crimson"
                    servoDelaySec={-0.8}
                    className="pointer-events-none absolute left-[35%] top-[14%] h-[68%] w-[28%]"
                    imgClassName="brightness-[0.78] contrast-[1.32] drop-shadow-[0_0_24px_rgba(255,20,20,0.55)]"
                  />
                )}
                {locations.watcherStage === 3 && (
                  <div className="pointer-events-none absolute left-[39%] top-[34%] font-mono text-2xl sm:text-4xl font-bold tracking-[0.18em] text-[#ff3b3b]/85 animate-light-buzz">
                    IT&apos;S ME
                  </div>
                )}
              </>
            )}

            {/* Rusted Bear (Stage Leader -> East Hall -> Right Door) */}
            {dustinHere && !cam.audioOnly && (
              activeCam === '4B' ? (
                <img
                  src={cutouts.jumpscareBear}
                  alt="Rusted Bear spotted close up on East Hall Corner"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute bottom-[6%] left-[22%] h-[84%] object-contain brightness-[0.9] contrast-[1.3] drop-shadow-[0_0_32px_rgba(220,30,30,0.5)] animate-robot-head-subtle"
                />
              ) : (
                <RoboticSuit
                  src={cutouts.bearRust}
                  alt="Rusted Bear spotted on camera"
                  species="bear"
                  variant="bear-rust"
                  servoDelaySec={-1.8}
                  className={`pointer-events-none absolute ${
                    activeCam === '1A'
                      ? 'bottom-[18%] left-[37%] h-[60%] w-[26%]'
                      : activeCam === '1B'
                      ? 'bottom-[24%] left-[39%] h-[44%] w-[22%]'
                      : activeCam === '7'
                      ? 'bottom-[14%] left-[34%] h-[58%] w-[26%]'
                      : activeCam === '4A'
                      ? 'bottom-[14%] left-[38%] h-[54%] w-[24%]'
                      : 'bottom-[16%] left-[36%] h-[52%] w-[24%]'
                  }`}
                  imgClassName="brightness-[0.76] contrast-[1.3] drop-shadow-[0_0_24px_rgba(0,0,0,0.95)]"
                />
              )
            )}

            {/* Indigo Bunny (Left Flank -> West Hall -> Left Door) */}
            {stalkerHere && !cam.audioOnly && (
              activeCam === '2B' ? (
                <img
                  src={cutouts.jumpscareBunny}
                  alt="Indigo Bunny spotted close up on West Hall Corner"
                  draggable={false}
                  referrerPolicy="no-referrer"
                  className="pointer-events-none absolute bottom-[4%] left-[22%] h-[86%] object-contain brightness-[0.9] contrast-[1.32] drop-shadow-[0_0_24px_rgba(0,0,0,0.95)] animate-robot-head-subtle"
                />
              ) : (
                <RoboticSuit
                  src={cutouts.bunnyIndigo}
                  alt="Indigo Bunny spotted on camera"
                  species="bunny"
                  variant="bunny-indigo"
                  servoDelaySec={-4.1}
                  className={`pointer-events-none absolute ${
                    activeCam === '1A'
                      ? 'bottom-[17%] left-[20%] h-[64%] w-[24%]'
                      : activeCam === '1B'
                      ? 'bottom-[14%] left-[18%] h-[54%] w-[22%]'
                      : activeCam === '5'
                      ? 'bottom-[10%] left-[40%] h-[66%] w-[26%]'
                      : activeCam === '2A'
                      ? 'bottom-[16%] left-[32%] h-[50%] w-[22%]'
                      : activeCam === '3'
                      ? 'bottom-[6%] left-[24%] h-[74%] w-[28%]'
                      : 'bottom-[15%] left-[31%] h-[56%] w-[24%]'
                  }`}
                  imgClassName="brightness-[0.74] contrast-[1.32] drop-shadow-[0_0_24px_rgba(0,0,0,0.95)]"
                />
              )
            )}

            {/* Yellow Chicken (Show Stage -> Dining -> Restrooms -> Kitchen -> East Hall -> Right Door) */}
            {chickenHere && !cam.audioOnly && (
              <RoboticSuit
                src={cutouts.chickenYellow}
                alt="Yellow Chicken spotted on camera"
                species="bear"
                variant="chicken-yellow"
                servoDelaySec={-3.2}
                className={`pointer-events-none absolute ${
                  activeCam === '1A'
                    ? 'bottom-[17%] right-[19%] h-[62%] w-[24%]'
                    : activeCam === '1B'
                    ? 'bottom-[16%] right-[20%] h-[50%] w-[22%]'
                    : activeCam === '7'
                    ? 'bottom-[10%] left-[24%] h-[64%] w-[26%]'
                    : activeCam === '4A'
                    ? 'bottom-[12%] left-[44%] h-[58%] w-[24%]'
                    : 'bottom-[8%] left-[34%] h-[76%] w-[32%]'
                }`}
                imgClassName="brightness-[0.82] contrast-[1.28] drop-shadow-[0_0_24px_rgba(0,0,0,0.95)]"
              />
            )}

            {/* Spare Moss Bunny suit staring silently from Backstage when Indigo Bunny is away */}
            {activeCam === '5' && !stalkerHere && (
              <RoboticSuit
                src={cutouts.bunnyMoss}
                alt="Spare Moss Bunny suit standing in Backstage"
                species="bunny"
                variant="bunny-moss"
                stillHead
                className="pointer-events-none absolute bottom-[12%] left-[39%] h-[60%] w-[24%]"
                imgClassName="opacity-85 brightness-[0.62] contrast-[1.34] drop-shadow-[0_0_20px_rgba(0,0,0,0.95)]"
              />
            )}

            {/* Rare Golden Bear apparition on West Hall Corner (CAM 2B) */}
            {activeCam === '2B' && locations.goldenPosterCam && !stalkerHere && (
              <>
                <RoboticSuit
                  src={cutouts.bearGolden}
                  alt="Golden Bear apparition in West Hall Corner"
                  species="bear"
                  variant="bear-golden"
                  servoDelaySec={-0.5}
                  className="pointer-events-none absolute bottom-[6%] left-[26%] h-[78%] w-[32%]"
                  imgClassName="brightness-[0.86] contrast-[1.38] drop-shadow-[0_0_30px_rgba(234,179,8,0.45)]"
                />
                <div className="pointer-events-none absolute inset-x-0 top-[24%] text-center font-mono text-4xl font-bold tracking-[0.28em] text-[#fde047]/80 animate-rec-blink">
                  IT&apos;S ME
                </div>
              </>
            )}

            {/* Crimson Pirate Fox advancing down West Hall! */}
            {watcherSprintHere && (
              <RoboticSuit
                src={cutouts.foxCrimson}
                alt="Crimson Fox advancing down West Hall"
                species="bear"
                variant="fox-crimson"
                sprinting
                className="pointer-events-none absolute bottom-[8%] left-[26%] h-[74%] w-[32%]"
                imgClassName="brightness-[0.9] contrast-[1.38] drop-shadow-[0_0_30px_rgba(255,30,30,0.75)]"
              />
            )}
          </div>
        </div>
      )}

      {/* Analog VHS Static + Scanlines + Curved CRT Border */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <StaticOverlay opacity={glitchBurst ? 0.78 : cam.audioOnly ? 0.38 : 0.2} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 crt-scanlines" />
      <div className="pointer-events-none absolute inset-0 z-10 crt-vignette" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 z-10 border-2 border-white/25"
      />

      {/* Top-Left Live REC Indicator (justified inside actual CCTV camera feed) */}
      <div className="pointer-events-none absolute left-8 top-8 z-20 flex items-center gap-3">
        <span
          className="h-5 w-5 rounded-full bg-[#dc2626] shadow-[0_0_12px_rgba(220,38,38,0.85)] animate-rec-blink"
          aria-hidden="true"
        />
        <span className="font-mono text-sm font-bold tracking-[0.2em] text-white/90">
          {cam.shortLabel}
        </span>
      </div>

      {/* Camera location label above map */}
      <div className="pointer-events-none absolute bottom-[270px] right-8 z-20 text-right sm:bottom-[292px]">
        <p className="font-[var(--font-display)] text-2xl font-bold uppercase tracking-[0.12em] text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]">
          {cam.name}
        </p>
      </div>

      {/* Authentic FNaF 1 Schematic Camera Map (Bottom Right) */}
      <div
        className="absolute bottom-20 right-6 z-30 h-[220px] w-[296px] sm:h-[240px] sm:w-[330px]"
        role="group"
        aria-label="Facility security camera map"
      >
        {/* Room outline boxes */}
        {CAMERAS.map((room) => (
          <div
            key={`box-${room.id}`}
            aria-hidden="true"
            className="pointer-events-none absolute border border-white/45 bg-black/55"
            style={{
              left: `${room.mapX}%`,
              top: `${room.mapY}%`,
              width: `${room.mapW}%`,
              height: `${room.mapH}%`,
            }}
          />
        ))}

        {/* Office "YOU" box */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4%] left-[42%] flex h-[10%] w-[11%] items-center justify-center border border-white/80 bg-white/15 font-mono text-[8px] font-bold text-white"
        >
          YOU
        </div>

        {/* Clickable CAM buttons */}
        {CAMERAS.map((room) => {
          const isActive = room.id === activeCam;
          return (
            <button
              key={room.id}
              type="button"
              onClick={() => onSelectCam(room.id)}
              style={{
                left: `${room.btnX}%`,
                top: `${room.btnY}%`,
              }}
              className={`absolute flex h-[28px] min-w-[48px] items-center justify-center border px-1.5 font-mono text-[10px] font-bold leading-none whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'border-[#d6ff7f] bg-[#5ea324] text-white shadow-[0_0_12px_rgba(125,230,50,0.65)]'
                  : 'border-white/85 bg-[#2a2f36]/95 text-white hover:bg-[#49515e]'
              }`}
            >
              CAM {room.id}
            </button>
          );
        })}
      </div>
    </div>
  );
}

import { Volume2 } from 'lucide-react';
import { CAMERAS, CAMERA_BY_ID } from './constants';
import { RoboticSuit, type RoomTone } from './RoboticSuit';
import { StaticOverlay } from './StaticOverlay';
import type { AnimatronicLocations, CamId, CutoutSet } from './types';

interface CameraMonitorProps {
  activeCam: CamId;
  onSelectCam: (cam: CamId) => void;
  locations: AnimatronicLocations;
  cutouts: CutoutSet;
  glitchBurst: boolean;
}

const ROOM_TONE_BY_CAM: Partial<Record<CamId, RoomTone>> = {
  '1A': 'stage',
  '1B': 'dining',
  '1C': 'cove',
  '2A': 'west-hall',
  '2B': 'west-corner',
  '3': 'closet',
  '4A': 'east-hall',
  '4B': 'east-corner',
  '5': 'backstage',
  '7': 'restrooms',
};

/** Sharp directional fixture light shafts matched to each room's physical lamp position. */
const ROOM_OVERHEAD_LIGHT: Partial<Record<CamId, string>> = {
  '1A': 'conic-gradient(from 154deg at 49% 16%, transparent 0deg, rgba(145, 225, 220, 0.14) 22deg, transparent 52deg)',
  '1B': 'linear-gradient(180deg, rgba(8, 12, 16, 0.25) 0%, transparent 48%, rgba(165, 185, 205, 0.1) 74%, rgba(0, 0, 0, 0.55) 100%)',
  '1C': 'conic-gradient(from 158deg at 48% 12%, transparent 0deg, rgba(210, 178, 195, 0.12) 18deg, transparent 42deg)',
  '2A': 'conic-gradient(from 152deg at 50% 10%, transparent 0deg, rgba(175, 215, 255, 0.18) 26deg, transparent 56deg)',
  '2B': 'conic-gradient(from 156deg at 56% 8%, transparent 0deg, rgba(190, 225, 255, 0.2) 22deg, transparent 48deg)',
  '3': 'conic-gradient(from 150deg at 56% 6%, transparent 0deg, rgba(255, 232, 160, 0.22) 26deg, transparent 58deg)',
  '4A': 'conic-gradient(from 152deg at 50% 8%, transparent 0deg, rgba(255, 204, 124, 0.2) 26deg, transparent 54deg)',
  '4B': 'conic-gradient(from 188deg at 66% 18%, transparent 0deg, rgba(255, 202, 118, 0.22) 32deg, transparent 62deg)',
  '5': 'conic-gradient(from 156deg at 52% 18%, transparent 0deg, rgba(255, 234, 176, 0.24) 22deg, transparent 50deg)',
  '7': 'conic-gradient(from 150deg at 54% 8%, transparent 0deg, rgba(155, 240, 238, 0.2) 28deg, transparent 56deg)',
};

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
  const roomTone: RoomTone = ROOM_TONE_BY_CAM[activeCam] ?? 'west-hall';
  const roomLight = ROOM_OVERHEAD_LIGHT[activeCam];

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
          <div className="relative h-full w-[108%] -ml-[4%] animate-cam-pan">
            <img
              src={cam.src}
              alt={`${cam.shortLabel} ${cam.name}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className={`h-full w-full object-cover ${cam.transformClass ?? ''} ${
                cam.filterClass ?? ''
              }`}
            />

            {/* Pirate Cove "OUT OF ORDER" sign + Fox masked cleanly behind parted curtains */}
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

                {/* Curtain-masked opening so Crimson Fox actually emerges from between the purple curtains */}
                <div
                  className="pointer-events-none absolute inset-0 overflow-hidden"
                  style={{
                    clipPath: 'polygon(36.5% 15%, 59.5% 13%, 59.5% 74%, 36.5% 78%)',
                    WebkitClipPath: 'polygon(36.5% 15%, 59.5% 13%, 59.5% 74%, 36.5% 78%)',
                  }}
                >
                  {locations.watcherStage === 1 && (
                    <RoboticSuit
                      src={cutouts.foxCrimson}
                      alt="Crimson Fox peeking from behind Pirate Cove curtains"
                      species="bear"
                      variant="fox-crimson"
                      roomTone="cove"
                      servoDelaySec={-2.5}
                      className="absolute bottom-[28%] left-[37%] h-[48%] w-[24%]"
                    />
                  )}
                  {locations.watcherStage === 2 && (
                    <RoboticSuit
                      src={cutouts.foxCrimson}
                      alt="Crimson Fox stepping out of Pirate Cove"
                      species="bear"
                      variant="fox-crimson"
                      roomTone="cove"
                      servoDelaySec={-0.8}
                      className="absolute bottom-[22%] left-[36%] h-[62%] w-[26%]"
                    />
                  )}
                </div>

                {locations.watcherStage === 3 && (
                  <div className="pointer-events-none absolute left-[39%] top-[34%] font-mono text-2xl sm:text-4xl font-bold tracking-[0.18em] text-[#ff3b3b]/85 animate-light-buzz">
                    IT&apos;S ME
                  </div>
                )}
              </>
            )}

            {/* Rusted Bear — anchored directly to each room's true floor plane */}
            {dustinHere && !cam.audioOnly && (
              activeCam === '4B' ? (
                <RoboticSuit
                  src={cutouts.bearRust}
                  alt="Rusted Bear standing in East Hall Corner"
                  species="bear"
                  variant="bear-rust"
                  roomTone="east-corner"
                  servoDelaySec={-1.8}
                  className="pointer-events-none absolute bottom-[9%] left-[38%] h-[70%] w-[28%]"
                />
              ) : (
                <RoboticSuit
                  src={cutouts.bearRust}
                  alt="Rusted Bear spotted on camera"
                  species="bear"
                  variant="bear-rust"
                  roomTone={roomTone}
                  servoDelaySec={-1.8}
                  className={`pointer-events-none absolute ${
                    activeCam === '1A'
                      ? 'bottom-[26%] left-[38%] h-[50%] w-[22%]'
                      : activeCam === '1B'
                      ? 'bottom-[38%] left-[44%] h-[36%] w-[18%]'
                      : activeCam === '7'
                      ? 'bottom-[10%] left-[38%] h-[58%] w-[24%]'
                      : 'bottom-[14%] left-[38%] h-[54%] w-[22%]'
                  }`}
                />
              )
            )}

            {/* Indigo Bunny — anchored directly to each room's true floor plane */}
            {stalkerHere && !cam.audioOnly && (
              activeCam === '2B' ? (
                <RoboticSuit
                  src={cutouts.bunnyIndigo}
                  alt="Indigo Bunny standing in West Hall Corner"
                  species="bunny"
                  variant="bunny-indigo"
                  roomTone="west-corner"
                  servoDelaySec={-4.1}
                  className="pointer-events-none absolute bottom-[10%] left-[26%] h-[70%] w-[28%]"
                />
              ) : (
                <RoboticSuit
                  src={cutouts.bunnyIndigo}
                  alt="Indigo Bunny spotted on camera"
                  species="bunny"
                  variant="bunny-indigo"
                  roomTone={roomTone}
                  servoDelaySec={-4.1}
                  className={`pointer-events-none absolute ${
                    activeCam === '1A'
                      ? 'bottom-[18%] left-[23%] h-[54%] w-[22%]'
                      : activeCam === '1B'
                      ? 'bottom-[28%] left-[38%] h-[40%] w-[18%]'
                      : activeCam === '5'
                      ? 'bottom-[16%] left-[42%] h-[56%] w-[22%]'
                      : activeCam === '2A'
                      ? 'bottom-[16%] left-[36%] h-[52%] w-[20%]'
                      : 'bottom-[8%] left-[44%] h-[62%] w-[24%]'
                  }`}
                />
              )
            )}

            {/* Yellow Chicken — anchored directly to each room's true floor plane */}
            {chickenHere && !cam.audioOnly && (
              <RoboticSuit
                src={cutouts.chickenYellow}
                alt="Yellow Chicken spotted on camera"
                species="bear"
                variant="chicken-yellow"
                roomTone={roomTone}
                servoDelaySec={-3.2}
                className={`pointer-events-none absolute ${
                  activeCam === '1A'
                    ? 'bottom-[34%] right-[24%] h-[47%] w-[21%]'
                    : activeCam === '1B'
                    ? 'bottom-[34%] left-[52%] h-[37%] w-[18%]'
                    : activeCam === '7'
                    ? 'bottom-[8%] left-[30%] h-[62%] w-[24%]'
                    : activeCam === '4A'
                    ? 'bottom-[12%] left-[42%] h-[56%] w-[22%]'
                    : 'bottom-[10%] left-[24%] h-[68%] w-[28%]'
                }`}
              />
            )}

            {/* Empty slumped Moss Bunny suit sitting lifeless on the Backstage concrete floor */}
            {activeCam === '5' && !stalkerHere && (
              <div className="pointer-events-none absolute bottom-[17%] left-[41%] flex h-[38%] w-[24%] items-end justify-center">
                <div className="relative inline-flex max-h-full max-w-full items-end justify-center">
                  {/* Wide seated floor contact shadow radiating away from the hanging bulb */}
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-[4%] left-[52%] h-[18%] w-[86%] -translate-x-1/2 rounded-full bg-black/82 blur-[7px]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute -bottom-[1%] left-1/2 h-[8%] w-[72%] -translate-x-1/2 rounded-full bg-black/95 blur-[2px]"
                  />
                  <img
                    src={cutouts.bunnyMoss}
                    alt="Empty Moss Bunny suit sitting slumped on the Backstage floor"
                    draggable={false}
                    referrerPolicy="no-referrer"
                    className="block max-h-full max-w-full h-auto w-auto object-contain brightness-[0.6] contrast-[1.3] saturate-[0.72]"
                  />
                  {/* Silhouette-locked backstage bulb shadow darkening the seated lower legs */}
                  <div
                    aria-hidden="true"
                    style={{
                      maskImage: `url("${cutouts.bunnyMoss}")`,
                      WebkitMaskImage: `url("${cutouts.bunnyMoss}")`,
                      maskSize: '100% 100%',
                      WebkitMaskSize: '100% 100%',
                      maskRepeat: 'no-repeat',
                      WebkitMaskRepeat: 'no-repeat',
                      background:
                        'linear-gradient(180deg, rgba(255, 232, 175, 0.14) 0%, rgba(16, 18, 14, 0.34) 55%, rgba(0, 0, 0, 0.88) 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />
                </div>
              </div>
            )}

            {/* Low drifting floor fog in Dining Area passing over animatronic shins for real depth */}
            {activeCam === '1B' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-[22%] h-[26%] opacity-45"
                style={{
                  background:
                    'linear-gradient(180deg, transparent 0%, rgba(165, 182, 198, 0.22) 48%, rgba(6, 8, 12, 0.55) 100%)',
                }}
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
                  roomTone="west-corner"
                  servoDelaySec={-0.5}
                  className="pointer-events-none absolute bottom-[10%] left-[28%] h-[70%] w-[28%]"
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
                roomTone="west-hall"
                sprinting
                className="pointer-events-none absolute bottom-[10%] left-[31%] h-[68%] w-[28%]"
              />
            )}

            {/* Subtle overhead fixture volumetric lighting cone unifying room & suit */}
            {roomLight && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 mix-blend-screen animate-bulb-flicker"
                style={{ background: roomLight }}
              />
            )}
          </div>
        </div>
      )}

      {/* Analog VHS Static + Scanlines + Curved CRT Border */}
      <div className="pointer-events-none absolute inset-0 z-10">
        <StaticOverlay opacity={glitchBurst ? 0.78 : cam.audioOnly ? 0.38 : 0.18} />
      </div>
      <div className="pointer-events-none absolute inset-0 z-10 crt-scanlines" />
      <div className="pointer-events-none absolute inset-0 z-10 crt-vignette" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-4 z-10 border-2 border-white/25"
      />

      {/* Top-Left Live REC Indicator + Readable Room Name (clear of buttons, clock, and map) */}
      <div className="pointer-events-none absolute left-5 top-14 sm:left-8 sm:top-[68px] z-20 flex items-center gap-3 drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
        <span
          className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0 rounded-full bg-[#dc2626] shadow-[0_0_12px_rgba(220,38,38,0.85)] animate-rec-blink"
          aria-hidden="true"
        />
        <span className="font-mono text-xs sm:text-sm font-bold tracking-[0.18em] text-white/90">
          {cam.shortLabel}
        </span>
        <span aria-hidden="true" className="text-white/40">
          ·
        </span>
        <span className="font-[var(--font-display)] text-lg sm:text-2xl font-bold uppercase tracking-[0.1em] text-white">
          {cam.name}
        </span>
      </div>

      {/* Authentic FNaF 1 Schematic Camera Map (Bottom Right) */}
      <div
        className="absolute bottom-14 right-4 z-30 h-[184px] w-[264px] sm:bottom-16 sm:right-6 sm:h-[210px] sm:w-[300px] lg:bottom-20 lg:h-[240px] lg:w-[330px]"
        role="group"
        aria-label="Facility security camera map"
      >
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

        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-[4%] left-[42%] flex h-[10%] w-[11%] items-center justify-center border border-white/80 bg-white/15 font-mono text-[8px] font-bold text-white"
        >
          YOU
        </div>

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

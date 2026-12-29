import { useEffect, useState } from 'react';
import { CAM_IMAGES, OFFICE_IMG } from './constants';
import { RoboticSuit } from './RoboticSuit';
import type { AnimatronicLocations, CutoutSet, DoorSide } from './types';

interface OfficeViewProps {
  panNormalized: number; // -1 (left) .. 0 (center) .. +1 (right)
  leftDoorClosed: boolean;
  rightDoorClosed: boolean;
  leftLightOn: boolean;
  rightLightOn: boolean;
  powerOut: boolean;
  slamTick: number;
  locations: AnimatronicLocations;
  cutouts: CutoutSet;
  onToggleDoor: (side: DoorSide) => void;
  onToggleLight: (side: DoorSide) => void;
  onPosterHonk: () => void;
}

/**
 * Exact 1-point perspective polygons tracing the inner edges of the riveted
 * steel doorways in office_panorama_1798571973244.jpg so lighting, hallways,
 * blast doors, and peeking suits NEVER spill outside as black rectangles.
 */
const LEFT_DOOR_POLYGON = 'polygon(6.0% 16.4%, 19.0% 24.4%, 19.0% 81.6%, 6.0% 96.2%)';
const RIGHT_DOOR_POLYGON = 'polygon(81.0% 24.4%, 94.0% 16.4%, 94.0% 96.2%, 81.0% 81.6%)';

export function OfficeView({
  panNormalized,
  leftDoorClosed,
  rightDoorClosed,
  leftLightOn,
  rightLightOn,
  powerOut,
  slamTick,
  locations,
  cutouts,
  onToggleDoor,
  onToggleLight,
  onPosterHonk,
}: OfficeViewProps) {
  const [honkFlash, setHonkFlash] = useState(false);

  // Subtle horizontal panning shift; office canvas is 142vw so edges always fill
  const translatePct = -panNormalized * 13.5;

  const leftThreat = locations.stalker === 'LEFT_DOOR';
  const rightBearThreat = locations.dustin === 'RIGHT_DOOR';
  const rightChickenThreat = locations.chicken === 'RIGHT_DOOR';
  const rightThreat = rightBearThreat || rightChickenThreat;

  useEffect(() => {
    if (!honkFlash) return;
    const t = window.setTimeout(() => setHonkFlash(false), 180);
    return () => window.clearTimeout(t);
  }, [honkFlash]);

  const triggerHonk = () => {
    setHonkFlash(true);
    onPosterHonk();
  };

  return (
    <div
      key={slamTick}
      className={`relative h-full w-full overflow-hidden bg-[#040406] select-none ${
        slamTick > 0 ? 'animate-office-slam' : ''
      }`}
    >
      {/* Wide panning office container */}
      <div
        className="absolute inset-y-0 left-1/2 h-full w-[142vw] min-w-[1160px] transition-transform duration-150 ease-out will-change-transform"
        style={{
          transform: `translateX(calc(-50% + ${translatePct}%))`,
        }}
      >
        {/* Base gritty cel-shaded pizzeria office panorama */}
        <img
          src={OFFICE_IMG}
          alt="Dark pizzeria night security office"
          draggable={false}
          referrerPolicy="no-referrer"
          className={`h-full w-full object-fill transition-all duration-300 ${
            powerOut ? 'brightness-[0.14] contrast-[1.45] saturate-0' : 'brightness-[0.9] contrast-[1.08]'
          }`}
        />

        {/* Flickering overhead light cone */}
        {!powerOut && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 animate-bulb-flicker"
            style={{
              background:
                'radial-gradient(ellipse 40% 52% at 50% 24%, rgba(255, 224, 168, 0.14) 0%, rgba(18, 22, 32, 0.25) 55%, rgba(0, 0, 0, 0.6) 100%)',
            }}
          />
        )}

        {/* Realistic volumetric floor & door-jamb light spill (LEFT) */}
        {leftLightOn && !powerOut && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 mix-blend-screen animate-light-buzz"
            style={{
              background:
                'radial-gradient(ellipse 26% 42% at 15% 68%, rgba(190, 218, 255, 0.34) 0%, rgba(130, 165, 220, 0.12) 52%, transparent 78%)',
            }}
          />
        )}

        {/* Realistic volumetric floor & door-jamb light spill (RIGHT) */}
        {rightLightOn && !powerOut && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 mix-blend-screen animate-light-buzz"
            style={{
              background:
                'radial-gradient(ellipse 26% 42% at 85% 68%, rgba(255, 228, 178, 0.32) 0%, rgba(210, 170, 110, 0.12) 52%, transparent 78%)',
            }}
          />
        )}

        {/* CRT desk monitor glow */}
        {!powerOut && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[42%] top-[36%] h-[24%] w-[18%] rounded-full opacity-45 blur-xl animate-light-buzz"
            style={{
              background: 'radial-gradient(circle, rgba(130, 195, 255, 0.48) 0%, transparent 72%)',
            }}
          />
        )}

        {/* Iconic clickable bear nose on the "BEAR PARTY" wall poster */}
        <button
          type="button"
          onClick={triggerHonk}
          aria-label="Honk poster bear nose"
          title="Honk"
          className={`absolute left-[35.1%] top-[36.2%] z-20 h-[3.8%] w-[2.2%] rounded-full cursor-pointer transition-transform ${
            honkFlash ? 'scale-125 bg-white/15' : 'hover:bg-white/5'
          }`}
        />

        {/* Grounded desk fan sitting firmly on top of the left-front flat desk slab (y ≈ 59.6%) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[37.4%] bottom-[40.4%] z-20 flex flex-col items-center"
          style={{ width: '3.6%' }}
        >
          {/* Fan cage */}
          <div className="relative flex aspect-square w-full items-center justify-center rounded-full border-[2.5px] border-[#0b0d12] bg-[#161920]/90 shadow-[0_4px_12px_rgba(0,0,0,0.85)]">
            <div
              className={`absolute inset-[9%] flex items-center justify-center ${
                powerOut ? '' : 'animate-fan-spin'
              }`}
            >
              <div className="absolute h-[92%] w-[20%] rounded-full border border-[#0b0d12] bg-[#404857]" />
              <div className="absolute h-[20%] w-[92%] rounded-full border border-[#0b0d12] bg-[#404857]" />
            </div>
            <div className="absolute inset-0 rounded-full border border-[#566075]/65" />
            <div className="absolute inset-[24%] rounded-full border border-[#566075]/50" />
            <div className="z-10 h-[24%] w-[24%] rounded-full border-[1.5px] border-[#0b0d12] bg-[#647087]" />
          </div>
          {/* Neck */}
          <div className="h-[10px] w-[20%] border-x-[1.5px] border-[#0b0d12] bg-[#1c2028]" />
          {/* Heavy oval base resting flush on desk surface */}
          <div className="relative h-[8px] w-[68%] rounded-full border-[1.5px] border-[#0b0d12] bg-[#2a303c] shadow-[0_3px_6px_rgba(0,0,0,0.95)]" />
          {/* Grounded dark contact shadow ellipse directly on desk */}
          <div className="mt-[-3px] h-[5px] w-[86%] rounded-full bg-black/75 blur-[1.5px]" />
        </div>

        {/* LEFT DOORWAY (EXACT PERSPECTIVE TRAPEZOID MASK — NO BLACK RECTANGLE OVERLAP!) */}
        <div
          className="absolute inset-0 z-10 overflow-hidden"
          style={{
            clipPath: LEFT_DOOR_POLYGON,
            WebkitClipPath: LEFT_DOOR_POLYGON,
          }}
        >
          {/* Real dark West Hall interior when LEFT LIGHT turns on */}
          {leftLightOn && !powerOut && (
            <div className="absolute inset-0 animate-light-buzz">
              <img
                src={CAM_IMAGES.westHall}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="absolute bottom-[3%] left-[4%] h-[84%] w-[18%] object-cover brightness-[0.84] contrast-[1.22] saturate-[0.72]"
              />
              {/* Soft depth fade into the steel doorway edges */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 9% 34% at 13.5% 56%, rgba(205, 226, 255, 0.24) 0%, rgba(16, 22, 34, 0.45) 56%, rgba(0, 0, 0, 0.92) 96%)',
                }}
              />
            </div>
          )}

          {/* Threat reveal: Indigo Bunny standing rigid in West Hall doorway with slow head tilt */}
          {leftLightOn && !powerOut && leftThreat && (
            <RoboticSuit
              src={cutouts.bunnyIndigo}
              alt="Indigo bunny animatronic lurking in the left doorway"
              species="bunny"
              variant="bunny-indigo"
              servoDelaySec={-1.4}
              className="absolute bottom-[6%] left-[1.5%] h-[78%] w-[22%]"
              imgClassName="brightness-[0.88] contrast-[1.28] drop-shadow-[0_0_24px_rgba(0,0,0,0.95)]"
            />
          )}

          {/* Subtle dark edge ambient shadow blending doorway depth naturally into steel frame */}
          {!leftLightOn && !powerOut && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(90deg, rgba(0,0,0,0.94) 5%, rgba(0,0,0,0.75) 14%, rgba(0,0,0,0.96) 21%)',
              }}
            />
          )}

          {/* POWER OUTAGE iconic flickering eyes peering out of the dark left doorway */}
          {powerOut && (
            <div className="absolute bottom-[20%] left-[6.8%] flex h-[48%] w-[12%] items-center justify-center animate-outage-eyes">
              <img
                src={cutouts.jumpscareBear}
                alt="Eyes flickering in the dark left doorway"
                draggable={false}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain opacity-80 brightness-[0.72] contrast-[1.65]"
              />
            </div>
          )}

          {/* Heavy Steel Blast Door clipped strictly to inner trapezoid frame */}
          <div
            aria-hidden="true"
            className="absolute left-[5.8%] top-[15%] z-20 flex h-[83%] w-[13.6%] flex-col justify-between border-x-2 border-b-4 border-[#0e1014] bg-[#2a2f37] shadow-[0_24px_36px_rgba(0,0,0,0.95)] transition-transform duration-150 ease-in"
            style={{
              transform: leftDoorClosed ? 'translateY(0%)' : 'translateY(-104%)',
              backgroundImage:
                'repeating-linear-gradient(to bottom, #373f4a 0px, #373f4a 22px, #1d2128 22px, #1d2128 28px)',
            }}
          >
            <div className="h-6 w-full border-b-2 border-[#14171c] bg-[#20242c]" />
            <div className="mx-auto w-[82%] border-y-2 border-[#161a20] bg-[#252a32]/85 py-1.5 text-center font-mono text-[10px] font-bold tracking-[0.2em] text-[#98a1b2]">
              LOCKED
            </div>
            <div
              className="h-8 w-full border-t-2 border-[#14171c]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(135deg, #c9971a 0px, #c9971a 10px, #181a1f 10px, #181a1f 20px)',
              }}
            />
          </div>
        </div>

        {/* LEFT WALL CONTROL BOX (DOOR / LIGHT) */}
        <div
          className={`absolute left-[21.4%] top-[43%] z-30 flex w-[4.4%] min-w-[52px] flex-col gap-2 rounded-md border-2 border-[#0e1014] bg-[#1f242c] p-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.88)] ${
            powerOut ? 'opacity-40' : ''
          }`}
        >
          <button
            type="button"
            disabled={powerOut}
            onClick={() => onToggleDoor('left')}
            className={`flex h-11 w-full items-center justify-center rounded border-2 font-mono text-[10px] font-bold tracking-wider transition-all cursor-pointer active:scale-95 ${
              leftDoorClosed
                ? 'border-[#7dff9e] bg-[#128538] text-white shadow-[0_0_16px_rgba(28,200,88,0.65)]'
                : 'border-[#ff8a8a] bg-[#8f1818] text-white shadow-[0_0_12px_rgba(220,38,38,0.45)] hover:bg-[#ad1e1e]'
            }`}
          >
            DOOR
          </button>
          <button
            type="button"
            disabled={powerOut}
            onClick={() => onToggleLight('left')}
            className={`flex h-11 w-full items-center justify-center rounded border-2 font-mono text-[10px] font-bold tracking-wider transition-all cursor-pointer active:scale-95 ${
              leftLightOn
                ? 'border-white bg-[#d8e8ff] text-[#0b1220] shadow-[0_0_18px_rgba(190,220,255,0.9)]'
                : 'border-[#5a6375] bg-[#2f3542] text-[#d0d6e2] hover:bg-[#3f4758]'
            }`}
          >
            LIGHT
          </button>
        </div>

        {/* RIGHT DOORWAY (EXACT PERSPECTIVE TRAPEZOID MASK — NO BLACK RECTANGLE OVERLAP!) */}
        <div
          className="absolute inset-0 z-10 overflow-hidden"
          style={{
            clipPath: RIGHT_DOOR_POLYGON,
            WebkitClipPath: RIGHT_DOOR_POLYGON,
          }}
        >
          {/* Real dark East Hall interior when RIGHT LIGHT turns on */}
          {rightLightOn && !powerOut && (
            <div className="absolute inset-0 animate-light-buzz">
              <img
                src={CAM_IMAGES.eastHall}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="absolute bottom-[3%] right-[4%] h-[84%] w-[18%] object-cover brightness-[0.86] contrast-[1.18]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 9% 34% at 86.5% 56%, rgba(255, 232, 184, 0.24) 0%, rgba(28, 22, 16, 0.45) 56%, rgba(0, 0, 0, 0.92) 96%)',
                }}
              />
            </div>
          )}

          {/* Threat reveal: Rusted Bear or Yellow Chicken standing rigid in East Hall doorway */}
          {rightLightOn && !powerOut && rightThreat && (
            <RoboticSuit
              src={rightBearThreat ? cutouts.bearRust : cutouts.chickenYellow}
              alt={
                rightBearThreat
                  ? 'Rusted bear animatronic peering into the right doorway'
                  : 'Yellow chicken animatronic peering into the right doorway'
              }
              species="bear"
              variant={rightBearThreat ? 'bear-rust' : 'chicken-yellow'}
              servoDelaySec={-3.1}
              className="absolute bottom-[6%] right-[1.5%] h-[78%] w-[22%]"
              imgClassName="brightness-[0.9] contrast-[1.28] drop-shadow-[0_0_24px_rgba(0,0,0,0.95)]"
            />
          )}

          {!rightLightOn && !powerOut && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(270deg, rgba(0,0,0,0.94) 5%, rgba(0,0,0,0.75) 14%, rgba(0,0,0,0.96) 21%)',
              }}
            />
          )}

          {/* Heavy Steel Blast Door clipped strictly to inner trapezoid frame */}
          <div
            aria-hidden="true"
            className="absolute right-[5.8%] top-[15%] z-20 flex h-[83%] w-[13.6%] flex-col justify-between border-x-2 border-b-4 border-[#0e1014] bg-[#2a2f37] shadow-[0_24px_36px_rgba(0,0,0,0.95)] transition-transform duration-150 ease-in"
            style={{
              transform: rightDoorClosed ? 'translateY(0%)' : 'translateY(-104%)',
              backgroundImage:
                'repeating-linear-gradient(to bottom, #373f4a 0px, #373f4a 22px, #1d2128 22px, #1d2128 28px)',
            }}
          >
            <div className="h-6 w-full border-b-2 border-[#14171c] bg-[#20242c]" />
            <div className="mx-auto w-[82%] border-y-2 border-[#161a20] bg-[#252a32]/85 py-1.5 text-center font-mono text-[10px] font-bold tracking-[0.2em] text-[#98a1b2]">
              LOCKED
            </div>
            <div
              className="h-8 w-full border-t-2 border-[#14171c]"
              style={{
                backgroundImage:
                  'repeating-linear-gradient(135deg, #c9971a 0px, #c9971a 10px, #181a1f 10px, #181a1f 20px)',
              }}
            />
          </div>
        </div>

        {/* RIGHT WALL CONTROL BOX (DOOR / LIGHT) */}
        <div
          className={`absolute right-[21.4%] top-[43%] z-30 flex w-[4.4%] min-w-[52px] flex-col gap-2 rounded-md border-2 border-[#0e1014] bg-[#1f242c] p-1.5 shadow-[0_12px_24px_rgba(0,0,0,0.88)] ${
            powerOut ? 'opacity-40' : ''
          }`}
        >
          <button
            type="button"
            disabled={powerOut}
            onClick={() => onToggleDoor('right')}
            className={`flex h-11 w-full items-center justify-center rounded border-2 font-mono text-[10px] font-bold tracking-wider transition-all cursor-pointer active:scale-95 ${
              rightDoorClosed
                ? 'border-[#7dff9e] bg-[#128538] text-white shadow-[0_0_16px_rgba(28,200,88,0.65)]'
                : 'border-[#ff8a8a] bg-[#8f1818] text-white shadow-[0_0_12px_rgba(220,38,38,0.45)] hover:bg-[#ad1e1e]'
            }`}
          >
            DOOR
          </button>
          <button
            type="button"
            disabled={powerOut}
            onClick={() => onToggleLight('right')}
            className={`flex h-11 w-full items-center justify-center rounded border-2 font-mono text-[10px] font-bold tracking-wider transition-all cursor-pointer active:scale-95 ${
              rightLightOn
                ? 'border-white bg-[#fff1cc] text-[#1a1306] shadow-[0_0_18px_rgba(255,220,145,0.9)]'
                : 'border-[#5a6375] bg-[#2f3542] text-[#d0d6e2] hover:bg-[#3f4758]'
            }`}
          >
            LIGHT
          </button>
        </div>

        {/* Rare GOLDEN BEAR sitting rigid & eerily inside the security office with subtle slow head tilt */}
        {!powerOut && locations.goldenActive && (
          <RoboticSuit
            src={cutouts.bearGolden}
            alt="Golden Bear apparition inside the security office"
            species="bear"
            variant="bear-golden"
            servoDelaySec={-2.2}
            className="pointer-events-none absolute bottom-[3%] left-[38%] z-20 h-[62%] w-[24%]"
            imgClassName="opacity-92 brightness-[0.82] contrast-[1.35] drop-shadow-[0_0_32px_rgba(234,179,8,0.45)]"
          />
        )}
      </div>

      {/* Deep cinematic horror vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          boxShadow: powerOut
            ? 'inset 0 0 180px rgba(0, 0, 0, 0.98)'
            : 'inset 0 0 140px rgba(0, 0, 0, 0.78)',
        }}
      />
    </div>
  );
}

import { useEffect, useRef, useState } from 'react';
import { BLAST_DOOR_IMG, CAM_IMAGES, OFFICE_IMG } from './constants';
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
 * steel doorways in office_panorama_1798571973244.jpg.
 */
const LEFT_DOOR_POLYGON = 'polygon(6.0% 16.4%, 19.0% 24.4%, 19.0% 81.6%, 6.0% 96.2%)';
const RIGHT_DOOR_POLYGON = 'polygon(81.0% 24.4%, 94.0% 16.4%, 94.0% 96.2%, 81.0% 81.6%)';

/** Crisp geometric doorway light projection onto the checkered floor tiles (cast by the steel jambs). */
const LEFT_FLOOR_BEAM = 'polygon(19.0% 81.6%, 44.0% 100%, 2.0% 100%, 6.0% 96.2%)';
const RIGHT_FLOOR_BEAM = 'polygon(81.0% 81.6%, 94.0% 96.2%, 98.0% 100%, 56.0% 100%)';

/** Tight light leak strictly underneath the rubber gasket of a closed steel blast door. */
const LEFT_DOOR_SEAM = 'polygon(6.0% 96.0%, 19.0% 81.4%, 19.8% 82.6%, 6.6% 97.6%)';
const RIGHT_DOOR_SEAM = 'polygon(81.0% 81.4%, 94.0% 96.0%, 93.4% 97.6%, 80.2% 82.6%)';

/** Door source plane size in local px before projective matrix3d warping onto the angled doorway quad. */
const DOOR_SRC_W = 240;
const DOOR_SRC_H = 540;

type QuadPct = [[number, number], [number, number], [number, number], [number, number]];

const LEFT_DOOR_QUAD: QuadPct = [
  [6.0, 16.4],
  [19.0, 24.4],
  [19.0, 81.6],
  [6.0, 96.2],
];

const RIGHT_DOOR_QUAD: QuadPct = [
  [81.0, 24.4],
  [94.0, 16.4],
  [94.0, 96.2],
  [81.0, 81.6],
];

function buildDoorHomography(quadPct: QuadPct, boxW: number, boxH: number): string {
  const [x0, y0] = [(quadPct[0][0] / 100) * boxW, (quadPct[0][1] / 100) * boxH];
  const [x1, y1] = [(quadPct[1][0] / 100) * boxW, (quadPct[1][1] / 100) * boxH];
  const [x2, y2] = [(quadPct[2][0] / 100) * boxW, (quadPct[2][1] / 100) * boxH];
  const [x3, y3] = [(quadPct[3][0] / 100) * boxW, (quadPct[3][1] / 100) * boxH];

  const dx1 = x1 - x2;
  const dx2 = x3 - x2;
  const dx3 = x0 - x1 + x2 - x3;
  const dy1 = y1 - y2;
  const dy2 = y3 - y2;
  const dy3 = y0 - y1 + y2 - y3;

  const det = dx1 * dy2 - dx2 * dy1;
  if (Math.abs(det) < 1e-6) return 'none';

  const g = (dx3 * dy2 - dx2 * dy3) / det;
  const h = (dx1 * dy3 - dx3 * dy1) / det;

  const a = x1 - x0 + g * x1;
  const b = x3 - x0 + h * x3;
  const c = x0;
  const d = y1 - y0 + g * y1;
  const e = y3 - y0 + h * y3;
  const f = y0;

  return `matrix3d(${a / DOOR_SRC_W}, ${d / DOOR_SRC_W}, 0, ${g / DOOR_SRC_W}, ${
    b / DOOR_SRC_H
  }, ${e / DOOR_SRC_H}, 0, ${h / DOOR_SRC_H}, 0, 0, 1, 0, ${c}, ${f}, 0, 1)`;
}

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
  const panoramaRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState<{ w: number; h: number }>({ w: 1817, h: 720 });

  useEffect(() => {
    const el = panoramaRef.current;
    if (!el) return;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        setBoxSize({ w: rect.width, h: rect.height });
      }
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const leftDoorMatrix = buildDoorHomography(LEFT_DOOR_QUAD, boxSize.w, boxSize.h);
  const rightDoorMatrix = buildDoorHomography(RIGHT_DOOR_QUAD, boxSize.w, boxSize.h);

  const translatePct = -panNormalized * 13.5;

  const leftThreat = locations.stalker === 'LEFT_DOOR';
  const rightBearThreat = locations.dustin === 'RIGHT_DOOR';
  const rightChickenThreat = locations.chicken === 'RIGHT_DOOR';
  const rightThreat = rightBearThreat || rightChickenThreat;

  // Physical occlusion: hallway light ONLY shines into the office when that steel gate is OPEN
  const leftBeamVisible = leftLightOn && !leftDoorClosed && !powerOut;
  const rightBeamVisible = rightLightOn && !rightDoorClosed && !powerOut;

  // When the gate is CLOSED and the switch is left on, ONLY a razor-thin crack leaks under the floor seal
  const leftSeamLeak = leftLightOn && leftDoorClosed && !powerOut;
  const rightSeamLeak = rightLightOn && rightDoorClosed && !powerOut;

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
        ref={panoramaRef}
        className="absolute inset-y-0 left-1/2 h-full w-[142vw] min-w-[820px] lg:min-w-[1160px] transition-transform duration-150 ease-out will-change-transform"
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
            powerOut ? 'brightness-[0.14] contrast-[1.45] saturate-0' : 'brightness-[0.88] contrast-[1.12]'
          }`}
        />

        {/* Crisp SVG lighting layer: tungsten ceiling cone, volumetric dusty hallway shafts & door shadow casts */}
        {!powerOut && (
          <svg
            aria-hidden="true"
            viewBox="0 0 1000 562"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          >
            <defs>
              <filter id="dust-noise" x="0%" y="0%" width="100%" height="100%">
                <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="noise" />
                <feColorMatrix
                  type="matrix"
                  values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0.08 0"
                  in="noise"
                  result="subtle"
                />
                <feComposite in="subtle" in2="SourceGraphic" operator="in" />
              </filter>
              <linearGradient id="ceiling-shaft" x1="0.5" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#ffe7b5" stopOpacity="0.22" />
                <stop offset="52%" stopColor="#ffcf80" stopOpacity="0.06" />
                <stop offset="100%" stopColor="#ffcf80" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="left-ray" x1="0" y1="0.5" x2="1" y2="0.85">
                <stop offset="0%" stopColor="#d9ebff" stopOpacity="0.46" />
                <stop offset="48%" stopColor="#9fc7f8" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#5a8ed4" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="right-ray" x1="1" y1="0.5" x2="0" y2="0.85">
                <stop offset="0%" stopColor="#ffe8bf" stopOpacity="0.46" />
                <stop offset="48%" stopColor="#f0bd74" stopOpacity="0.16" />
                <stop offset="100%" stopColor="#c48336" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Crisp flickering overhead ceiling bulb filament & tight tungsten beam onto desk */}
            <g className="animate-bulb-flicker" style={{ mixBlendMode: 'screen' }}>
              <polygon points="486,84 514,84 690,344 310,344" fill="url(#ceiling-shaft)" />
              <circle cx="500" cy="84" r="6" fill="#fff4d6" opacity="0.95" />
              <circle cx="500" cy="84" r="18" fill="#ffd991" opacity="0.25" />
            </g>

            {/* OPEN LEFT DOORWAY — crisp hard-edged jamb-cast hallway shaft across floor & air */}
            {leftBeamVisible && (
              <g className="animate-light-buzz" style={{ mixBlendMode: 'screen' }}>
                {/* Upper airborne dusty light shaft entering diagonally from corridor */}
                <polygon points="60,92 190,137 320,398 150,562 60,540" fill="url(#left-ray)" opacity="0.65" />
                {/* Hard-edged specular beam projected across checkered floor tiles */}
                <polygon points="60,540 190,458 430,562 35,562" fill="url(#left-ray)" opacity="0.95" />
                {/* Crisp faint noise pass to break digital flatness */}
                <polygon
                  points="60,92 190,137 430,562 35,562"
                  fill="#b8d9ff"
                  opacity="0.16"
                  filter="url(#dust-noise)"
                />
                {/* Long crisp shadow cast across floor tiles when Indigo Bunny blocks the light */}
                {leftThreat && (
                  <polygon
                    points="96,498 152,474 365,562 215,562"
                    fill="#020306"
                    opacity="0.68"
                    style={{ mixBlendMode: 'multiply' }}
                  />
                )}
              </g>
            )}

            {/* OPEN RIGHT DOORWAY — crisp hard-edged jamb-cast sodium hallway shaft across floor & air */}
            {rightBeamVisible && (
              <g className="animate-light-buzz" style={{ mixBlendMode: 'screen' }}>
                <polygon points="940,92 810,137 680,398 850,562 940,540" fill="url(#right-ray)" opacity="0.65" />
                <polygon points="940,540 810,458 570,562 965,562" fill="url(#right-ray)" opacity="0.95" />
                <polygon
                  points="940,92 810,137 570,562 965,562"
                  fill="#ffdca0"
                  opacity="0.16"
                  filter="url(#dust-noise)"
                />
                {/* Long crisp shadow cast across floor tiles when Bear or Chicken blocks the light */}
                {rightThreat && (
                  <polygon
                    points="904,498 848,474 635,562 785,562"
                    fill="#050302"
                    opacity="0.68"
                    style={{ mixBlendMode: 'multiply' }}
                  />
                )}
              </g>
            )}
          </svg>
        )}

        {/* Sharp CRT tile/surface bounce strictly hugging the desk slab & monitor bezels */}
        {!powerOut && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[41.2%] top-[56.8%] z-10 h-[3.2%] w-[18.4%] animate-light-buzz"
            style={{
              background:
                'linear-gradient(180deg, rgba(162, 220, 255, 0.32) 0%, rgba(112, 178, 232, 0.08) 70%, transparent 100%)',
            }}
          />
        )}

        {/* Physical floor tile specular reflection strips ONLY when corresponding gate is OPEN & light ON */}
        {leftBeamVisible && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 mix-blend-overlay animate-light-buzz"
            style={{
              clipPath: LEFT_FLOOR_BEAM,
              WebkitClipPath: LEFT_FLOOR_BEAM,
              background:
                'linear-gradient(118deg, rgba(220, 238, 255, 0.85) 0%, rgba(168, 208, 255, 0.35) 38%, rgba(255, 255, 255, 0) 92%)',
            }}
          />
        )}
        {rightBeamVisible && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10 mix-blend-overlay animate-light-buzz"
            style={{
              clipPath: RIGHT_FLOOR_BEAM,
              WebkitClipPath: RIGHT_FLOOR_BEAM,
              background:
                'linear-gradient(242deg, rgba(255, 236, 198, 0.85) 0%, rgba(245, 194, 118, 0.35) 38%, rgba(255, 255, 255, 0) 92%)',
            }}
          />
        )}

        {/* Razor-thin light leak strictly underneath the CLOSED blast door floor seal */}
        {leftSeamLeak && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 animate-light-buzz"
            style={{
              clipPath: LEFT_DOOR_SEAM,
              WebkitClipPath: LEFT_DOOR_SEAM,
              background:
                'linear-gradient(110deg, rgba(210, 232, 255, 0.92) 0%, rgba(170, 208, 255, 0.65) 100%)',
              boxShadow: '0 0 8px rgba(185, 220, 255, 0.85)',
            }}
          />
        )}
        {rightSeamLeak && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 animate-light-buzz"
            style={{
              clipPath: RIGHT_DOOR_SEAM,
              WebkitClipPath: RIGHT_DOOR_SEAM,
              background:
                'linear-gradient(250deg, rgba(255, 232, 185, 0.92) 0%, rgba(245, 202, 130, 0.65) 100%)',
              boxShadow: '0 0 8px rgba(255, 220, 150, 0.85)',
            }}
          />
        )}

        {/* Grounded crisp blast-door floor shadow when gate is slammed closed */}
        {leftDoorClosed && !powerOut && !leftSeamLeak && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              clipPath: LEFT_FLOOR_BEAM,
              WebkitClipPath: LEFT_FLOOR_BEAM,
              background: 'linear-gradient(125deg, rgba(0, 0, 0, 0.68) 0%, transparent 40%)',
            }}
          />
        )}
        {rightDoorClosed && !powerOut && !rightSeamLeak && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
            style={{
              clipPath: RIGHT_FLOOR_BEAM,
              WebkitClipPath: RIGHT_FLOOR_BEAM,
              background: 'linear-gradient(235deg, rgba(0, 0, 0, 0.68) 0%, transparent 40%)',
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

        {/* Grounded desk fan sitting firmly on top of the left-front flat desk slab */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[37.4%] bottom-[40.4%] z-20 flex flex-col items-center"
          style={{ width: '3.6%' }}
        >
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
          <div className="h-[10px] w-[20%] border-x-[1.5px] border-[#0b0d12] bg-[#1c2028]" />
          <div className="relative h-[8px] w-[68%] rounded-full border-[1.5px] border-[#0b0d12] bg-[#2a303c] shadow-[0_3px_6px_rgba(0,0,0,0.95)]" />
          <div className="mt-[-3px] h-[5px] w-[86%] rounded-full bg-black/75 blur-[1.5px]" />
        </div>

        {/* LEFT DOORWAY (EXACT PERSPECTIVE TRAPEZOID MASK) */}
        <div
          className="absolute inset-0 z-10 overflow-hidden"
          style={{
            clipPath: LEFT_DOOR_POLYGON,
            WebkitClipPath: LEFT_DOOR_POLYGON,
          }}
        >
          {/* Real dark West Hall interior — strictly hidden when gate is closed! */}
          {leftBeamVisible && (
            <div className="absolute inset-0 animate-light-buzz">
              <img
                src={CAM_IMAGES.westHall}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="absolute bottom-[3%] left-[4%] h-[84%] w-[18%] object-cover brightness-[0.9] contrast-[1.32] saturate-[0.76]"
              />
              {/* Crisp doorway edge ambient occlusion framing the lit corridor */}
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(0, 0, 0, 0.9) 5.5%, transparent 10.5%, transparent 16.5%, rgba(0, 0, 0, 0.85) 20%)',
                }}
              />
            </div>
          )}

          {/* Threat reveal: Indigo Bunny grounded inside OPEN lit left doorway */}
          {leftBeamVisible && leftThreat && (
            <RoboticSuit
              src={cutouts.bunnyIndigo}
              alt="Indigo bunny animatronic lurking in the left doorway"
              species="bunny"
              variant="bunny-indigo"
              roomTone="door-left"
              servoDelaySec={-1.4}
              className="absolute bottom-[9%] left-[1.5%] h-[72%] w-[22%]"
            />
          )}

          {/* Pitch-black recess when gate is open and light is off */}
          {!leftBeamVisible && !leftDoorClosed && !powerOut && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(0,0,0,0.98) 6%, rgba(0,0,0,0.88) 13%, rgba(0,0,0,0.99) 20%)',
              }}
            />
          )}

          {/* POWER OUTAGE iconic flickering eyes peering out of the open dark left doorway */}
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

          {/* Perspective-Warped SOLID Steel Blast Door (LEFT) — ZERO hallway light bleed-through */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 overflow-hidden"
            style={{
              width: `${DOOR_SRC_W}px`,
              height: `${DOOR_SRC_H}px`,
              transformOrigin: '0 0',
              transform: leftDoorMatrix,
            }}
          >
            <div
              className="relative h-full w-full bg-[#15181d] transition-transform duration-150 ease-in will-change-transform"
              style={{
                transform: leftDoorClosed ? 'translateY(0%)' : 'translateY(-102%)',
              }}
            >
              <img
                src={BLAST_DOOR_IMG}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-fill transition-all duration-200 ${
                  powerOut ? 'brightness-[0.2] contrast-[1.32]' : 'brightness-[0.74] contrast-[1.22]'
                }`}
              />
              {/* Interior recess shading ONLY — dark steel stays physically opaque */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(0,0,0,0.42) 0%, transparent 22%, rgba(0,0,0,0.22) 72%, rgba(0,0,0,0.74) 100%), linear-gradient(180deg, rgba(0,0,0,0.62) 0%, transparent 14%, transparent 86%, rgba(0,0,0,0.5) 100%)',
                }}
              />
            </div>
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

        {/* RIGHT DOORWAY (EXACT PERSPECTIVE TRAPEZOID MASK) */}
        <div
          className="absolute inset-0 z-10 overflow-hidden"
          style={{
            clipPath: RIGHT_DOOR_POLYGON,
            WebkitClipPath: RIGHT_DOOR_POLYGON,
          }}
        >
          {/* Real dark East Hall interior — strictly hidden when gate is closed! */}
          {rightBeamVisible && (
            <div className="absolute inset-0 animate-light-buzz">
              <img
                src={CAM_IMAGES.eastHall}
                alt=""
                aria-hidden="true"
                draggable={false}
                referrerPolicy="no-referrer"
                className="absolute bottom-[3%] right-[4%] h-[84%] w-[18%] object-cover brightness-[0.9] contrast-[1.28]"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(270deg, rgba(0, 0, 0, 0.9) 5.5%, transparent 10.5%, transparent 16.5%, rgba(0, 0, 0, 0.85) 20%)',
                }}
              />
            </div>
          )}

          {/* Threat reveal: Rusted Bear or Yellow Chicken grounded inside OPEN lit right doorway */}
          {rightBeamVisible && rightThreat && (
            <RoboticSuit
              src={rightBearThreat ? cutouts.bearRust : cutouts.chickenYellow}
              alt={
                rightBearThreat
                  ? 'Rusted bear animatronic peering into the right doorway'
                  : 'Yellow chicken animatronic peering into the right doorway'
              }
              species="bear"
              variant={rightBearThreat ? 'bear-rust' : 'chicken-yellow'}
              roomTone="door-right"
              servoDelaySec={-3.1}
              className="absolute bottom-[9%] right-[1.5%] h-[72%] w-[22%]"
            />
          )}

          {!rightBeamVisible && !rightDoorClosed && !powerOut && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(270deg, rgba(0,0,0,0.98) 6%, rgba(0,0,0,0.88) 13%, rgba(0,0,0,0.99) 20%)',
              }}
            />
          )}

          {/* Perspective-Warped SOLID Steel Blast Door (RIGHT) — ZERO hallway light bleed-through */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-20 overflow-hidden"
            style={{
              width: `${DOOR_SRC_W}px`,
              height: `${DOOR_SRC_H}px`,
              transformOrigin: '0 0',
              transform: rightDoorMatrix,
            }}
          >
            <div
              className="relative h-full w-full bg-[#15181d] transition-transform duration-150 ease-in will-change-transform"
              style={{
                transform: rightDoorClosed ? 'translateY(0%)' : 'translateY(-102%)',
              }}
            >
              <img
                src={BLAST_DOOR_IMG}
                alt=""
                draggable={false}
                referrerPolicy="no-referrer"
                className={`h-full w-full object-fill transition-all duration-200 ${
                  powerOut ? 'brightness-[0.2] contrast-[1.32]' : 'brightness-[0.74] contrast-[1.22]'
                }`}
              />
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(270deg, rgba(0,0,0,0.42) 0%, transparent 22%, rgba(0,0,0,0.22) 72%, rgba(0,0,0,0.74) 100%), linear-gradient(180deg, rgba(0,0,0,0.62) 0%, transparent 14%, transparent 86%, rgba(0,0,0,0.5) 100%)',
                }}
              />
            </div>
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

        {/* Rare GOLDEN BEAR sitting grounded inside the security office bathed in CRT bounce light */}
        {!powerOut && locations.goldenActive && (
          <RoboticSuit
            src={cutouts.bearGolden}
            alt="Golden Bear apparition inside the security office"
            species="bear"
            variant="bear-golden"
            roomTone="office"
            servoDelaySec={-2.2}
            className="pointer-events-none absolute bottom-[3%] left-[38%] z-20 h-[62%] w-[24%]"
          />
        )}
      </div>

      {/* Deep cinematic horror vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        style={{
          boxShadow: powerOut
            ? 'inset 0 0 185px rgba(0, 0, 0, 0.98)'
            : 'inset 0 0 150px rgba(0, 0, 0, 0.84)',
        }}
      />
    </div>
  );
}

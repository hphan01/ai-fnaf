import type { CSSProperties } from 'react';

export type SuitVariant =
  | 'bear-rust'
  | 'bear-golden'
  | 'bunny-indigo'
  | 'bunny-moss'
  | 'chicken-yellow'
  | 'fox-crimson';

export type RoomTone =
  | 'stage'
  | 'dining'
  | 'cove'
  | 'west-hall'
  | 'west-corner'
  | 'east-hall'
  | 'east-corner'
  | 'restrooms'
  | 'closet'
  | 'backstage'
  | 'door-left'
  | 'door-right'
  | 'office';

interface RoomLightingStyle {
  /** Base brightness/contrast/saturation adjustment applied to the sprite itself. */
  filter: string;
  /** Silhouette-masked multiply/shadow gradient so legs melt into floor shadow & upper edges pick up room tone. */
  shadeOverlay: string;
  /** Subtle colored rim/bounce overlay clipped strictly to the suit silhouette (soft-light / overlay). */
  rimOverlay: string;
  /** Width/skew factor for grounded floor contact shadow. */
  shadowScaleX: number;
  shadowOffsetX: string;
}

const ROOM_LIGHTING: Record<RoomTone, RoomLightingStyle> = {
  stage: {
    filter: 'brightness(0.68) contrast(1.22) saturate(0.76)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(16, 36, 40, 0.14) 0%, rgba(12, 18, 22, 0.34) 55%, rgba(2, 4, 6, 0.86) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 65% 45% at 50% 10%, rgba(145, 225, 220, 0.35) 0%, transparent 72%)',
    shadowScaleX: 1.05,
    shadowOffsetX: '0%',
  },
  dining: {
    filter: 'brightness(0.56) contrast(1.28) saturate(0.62)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(12, 18, 24, 0.25) 0%, rgba(8, 12, 16, 0.5) 55%, rgba(2, 3, 5, 0.92) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 70% 42% at 50% 6%, rgba(175, 200, 225, 0.24) 0%, transparent 72%)',
    shadowScaleX: 1.12,
    shadowOffsetX: '0%',
  },
  cove: {
    filter: 'brightness(0.54) contrast(1.32) saturate(0.72)',
    shadeOverlay:
      'linear-gradient(90deg, rgba(2, 2, 4, 0.88) 0%, rgba(10, 6, 12, 0.24) 26%, rgba(10, 6, 12, 0.24) 74%, rgba(2, 2, 4, 0.88) 100%), linear-gradient(180deg, rgba(6, 4, 8, 0.38) 0%, rgba(8, 4, 6, 0.26) 45%, rgba(0, 0, 0, 0.94) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 60% 38% at 50% 28%, rgba(215, 165, 205, 0.18) 0%, transparent 72%)',
    shadowScaleX: 1.08,
    shadowOffsetX: '0%',
  },
  'west-hall': {
    filter: 'brightness(0.58) contrast(1.32) saturate(0.66)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(8, 14, 22, 0.22) 0%, rgba(6, 10, 16, 0.44) 60%, rgba(0, 0, 2, 0.9) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 58% 42% at 50% 8%, rgba(165, 208, 255, 0.38) 0%, transparent 70%)',
    shadowScaleX: 1.15,
    shadowOffsetX: '0%',
  },
  'west-corner': {
    filter: 'brightness(0.66) contrast(1.28) saturate(0.68)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(8, 14, 20, 0.16) 0%, rgba(6, 10, 14, 0.36) 62%, rgba(0, 0, 2, 0.88) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 62% 38% at 56% 8%, rgba(190, 222, 255, 0.42) 0%, transparent 70%)',
    shadowScaleX: 1.1,
    shadowOffsetX: '-4%',
  },
  'east-hall': {
    filter: 'brightness(0.62) contrast(1.26) saturate(0.84) sepia(0.18)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(28, 18, 8, 0.18) 0%, rgba(16, 10, 4, 0.42) 58%, rgba(2, 2, 2, 0.92) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 62% 40% at 48% 8%, rgba(255, 206, 128, 0.4) 0%, transparent 72%)',
    shadowScaleX: 1.12,
    shadowOffsetX: '2%',
  },
  'east-corner': {
    filter: 'brightness(0.68) contrast(1.24) saturate(0.88) sepia(0.2)',
    shadeOverlay:
      'linear-gradient(100deg, rgba(8, 6, 4, 0.56) 0%, rgba(20, 12, 4, 0.14) 55%, rgba(255, 190, 95, 0.06) 100%), linear-gradient(180deg, rgba(16, 10, 4, 0.14) 0%, rgba(10, 6, 2, 0.36) 64%, rgba(0, 0, 0, 0.9) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 56% 42% at 78% 24%, rgba(255, 204, 118, 0.46) 0%, transparent 70%)',
    shadowScaleX: 1.18,
    shadowOffsetX: '-12%',
  },
  restrooms: {
    filter: 'brightness(0.6) contrast(1.26) saturate(0.64) hue-rotate(-14deg)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(6, 28, 30, 0.2) 0%, rgba(4, 18, 20, 0.42) 60%, rgba(0, 4, 5, 0.9) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 60% 42% at 50% 6%, rgba(155, 240, 238, 0.36) 0%, transparent 70%)',
    shadowScaleX: 1.1,
    shadowOffsetX: '2%',
  },
  closet: {
    filter: 'brightness(0.58) contrast(1.3) saturate(0.74) sepia(0.14)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(24, 22, 12, 0.14) 0%, rgba(10, 12, 8, 0.44) 60%, rgba(2, 2, 2, 0.92) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 58% 36% at 54% 6%, rgba(255, 232, 160, 0.42) 0%, transparent 70%)',
    shadowScaleX: 1.08,
    shadowOffsetX: '4%',
  },
  backstage: {
    filter: 'brightness(0.56) contrast(1.28) saturate(0.68) sepia(0.1)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(20, 18, 12, 0.18) 0%, rgba(8, 10, 8, 0.48) 58%, rgba(2, 2, 2, 0.92) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 56% 42% at 44% 8%, rgba(255, 236, 180, 0.38) 0%, transparent 72%)',
    shadowScaleX: 1.16,
    shadowOffsetX: '8%',
  },
  'door-left': {
    filter: 'brightness(0.72) contrast(1.34) saturate(0.72)',
    shadeOverlay:
      'linear-gradient(90deg, rgba(0, 0, 4, 0.8) 0%, rgba(6, 12, 24, 0.22) 32%, rgba(8, 14, 24, 0.14) 76%, rgba(2, 6, 14, 0.45) 100%), linear-gradient(180deg, rgba(4, 10, 20, 0.22) 0%, rgba(2, 4, 8, 0.18) 52%, rgba(0, 0, 0, 0.88) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 46% 68% at 88% 42%, rgba(178, 214, 255, 0.5) 0%, transparent 74%)',
    shadowScaleX: 1.18,
    shadowOffsetX: '8%',
  },
  'door-right': {
    filter: 'brightness(0.74) contrast(1.34) saturate(0.88) sepia(0.14)',
    shadeOverlay:
      'linear-gradient(270deg, rgba(0, 0, 0, 0.8) 0%, rgba(24, 14, 4, 0.22) 32%, rgba(20, 12, 4, 0.14) 76%, rgba(10, 6, 2, 0.45) 100%), linear-gradient(180deg, rgba(16, 10, 2, 0.22) 0%, rgba(6, 4, 2, 0.18) 52%, rgba(0, 0, 0, 0.88) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 46% 68% at 12% 42%, rgba(255, 224, 165, 0.52) 0%, transparent 74%)',
    shadowScaleX: 1.18,
    shadowOffsetX: '-8%',
  },
  office: {
    filter: 'brightness(0.72) contrast(1.32) saturate(0.85)',
    shadeOverlay:
      'linear-gradient(180deg, rgba(14, 16, 22, 0.18) 0%, rgba(8, 10, 14, 0.34) 58%, rgba(0, 0, 0, 0.92) 100%)',
    rimOverlay:
      'radial-gradient(ellipse 68% 44% at 50% 18%, rgba(150, 206, 255, 0.28) 0%, transparent 72%)',
    shadowScaleX: 1.24,
    shadowOffsetX: '0%',
  },
};

interface SuitContour {
  /** Contoured polygon hugging ears, skull, snout, face, and rounded lower jaw — stays clear of shoulders. */
  headPolygon: string;
  /** Contoured polygon preserving 100% of shoulders, arms, torso, bowtie, legs, and feet intact. */
  bodyPolygon: string;
  /** Vertical neck hinge percentage where the head pivots smoothly. */
  pivotY: number;
  /** Subtle dark metallic neck joint tucked behind the jaw so head tilts never expose empty gaps. */
  neckLeftPct: number;
  neckTopPct: number;
  neckWidthPct: number;
  neckHeightPct: number;
}

const SUIT_CONTOURS: Record<SuitVariant, SuitContour> = {
  'bear-rust': {
    headPolygon:
      'polygon(0% 0%, 100% 0%, 100% 27.5%, 67.5% 27.5%, 65.5% 34%, 61.5% 39.2%, 50% 40.6%, 38.5% 39.2%, 34.5% 34%, 32.5% 27.5%, 0% 27.5%)',
    bodyPolygon:
      'polygon(0% 26.5%, 33.5% 26.5%, 35.5% 33.2%, 39.5% 38%, 50% 39.2%, 60.5% 38%, 64.5% 33.2%, 66.5% 26.5%, 100% 26.5%, 100% 100%, 0% 100%)',
    pivotY: 37.5,
    neckLeftPct: 37,
    neckTopPct: 33,
    neckWidthPct: 26,
    neckHeightPct: 9.5,
  },
  'bear-golden': {
    headPolygon:
      'polygon(0% 0%, 100% 0%, 100% 25.5%, 66% 25.5%, 64% 31%, 60% 36%, 50% 37.2%, 40% 36%, 36% 31%, 34% 25.5%, 0% 25.5%)',
    bodyPolygon:
      'polygon(0% 24.5%, 35% 24.5%, 37% 30.2%, 40.8% 35%, 50% 36%, 59.2% 35%, 63% 30.2%, 65% 24.5%, 100% 24.5%, 100% 100%, 0% 100%)',
    pivotY: 34.5,
    neckLeftPct: 38,
    neckTopPct: 30,
    neckWidthPct: 24,
    neckHeightPct: 9.5,
  },
  'bunny-indigo': {
    headPolygon:
      'polygon(0% 0%, 100% 0%, 100% 33%, 66% 33%, 64% 39%, 60% 42.8%, 50% 44%, 40% 42.8%, 36% 39%, 34% 33%, 0% 33%)',
    bodyPolygon:
      'polygon(0% 32%, 35% 32%, 37% 38%, 40.8% 41.8%, 50% 42.8%, 59.2% 41.8%, 63% 38%, 65% 32%, 100% 32%, 100% 100%, 0% 100%)',
    pivotY: 40.5,
    neckLeftPct: 38,
    neckTopPct: 36,
    neckWidthPct: 24,
    neckHeightPct: 9.5,
  },
  'bunny-moss': {
    headPolygon:
      'polygon(0% 0%, 100% 0%, 100% 33%, 64% 33%, 62% 38.5%, 58.5% 41.8%, 50% 43%, 41.5% 41.8%, 38% 38.5%, 36% 33%, 0% 33%)',
    bodyPolygon:
      'polygon(0% 32%, 37% 32%, 39% 37.5%, 42.2% 40.8%, 50% 41.8%, 57.8% 40.8%, 61% 37.5%, 63% 32%, 100% 32%, 100% 100%, 0% 100%)',
    pivotY: 39.5,
    neckLeftPct: 39,
    neckTopPct: 35,
    neckWidthPct: 22,
    neckHeightPct: 9.5,
  },
  'chicken-yellow': {
    headPolygon:
      'polygon(0% 0%, 100% 0%, 100% 27%, 66% 27%, 63.5% 33%, 59.5% 38.2%, 50% 39.2%, 40.5% 38.2%, 36.5% 33%, 34% 27%, 0% 27%)',
    bodyPolygon:
      'polygon(0% 26%, 35% 26%, 37.5% 32%, 41% 37%, 50% 38%, 59% 37%, 62.5% 32%, 65% 26%, 100% 26%, 100% 100%, 0% 100%)',
    pivotY: 36.5,
    neckLeftPct: 38,
    neckTopPct: 32,
    neckWidthPct: 24,
    neckHeightPct: 9,
  },
  'fox-crimson': {
    headPolygon:
      'polygon(0% 0%, 100% 0%, 100% 28%, 68% 28%, 62% 33.5%, 59% 39.5%, 50% 41.4%, 41% 39.5%, 38% 33.5%, 32% 28%, 0% 28%)',
    bodyPolygon:
      'polygon(0% 27%, 33% 27%, 39% 32.5%, 42% 38.4%, 50% 40.2%, 58% 38.4%, 61% 32.5%, 67% 27%, 100% 27%, 100% 100%, 0% 100%)',
    pivotY: 38.5,
    neckLeftPct: 39,
    neckTopPct: 33,
    neckWidthPct: 22,
    neckHeightPct: 10,
  },
};

interface RoboticSuitProps {
  src: string;
  alt: string;
  species: 'bear' | 'bunny';
  variant?: SuitVariant;
  /** Room-matched lighting, floor ambient occlusion, and rim highlight preset. */
  roomTone?: RoomTone;
  className?: string;
  imgClassName?: string;
  style?: CSSProperties;
  /** Disable head movement (for completely frozen eerie stares). */
  stillHead?: boolean;
  /** Staggered delay so multiple suits never tilt in unison. */
  servoDelaySec?: number;
  /** Optional smooth linear hallway charge mode for Pirate Cove runner. */
  sprinting?: boolean;
}

/**
 * Renders a heavy, grounded, room-lit mechanical animatronic suit:
 * - Invisible in-flow sizer guarantees ALL layers share the exact same 3:4 pixel frame.
 * - Grounded two-tier contact shadow anchors the feet directly to the room's floor plane.
 * - Silhouette-masked ambient shading & rim highlights integrate the suit organically into room lighting.
 */
export function RoboticSuit({
  src,
  alt,
  species,
  variant,
  roomTone,
  className = '',
  imgClassName = '',
  style,
  stillHead = false,
  servoDelaySec = 0,
  sprinting = false,
}: RoboticSuitProps) {
  const resolvedVariant: SuitVariant =
    variant ?? (species === 'bunny' ? 'bunny-indigo' : 'bear-rust');
  const contour = SUIT_CONTOURS[resolvedVariant];
  const lighting = roomTone ? ROOM_LIGHTING[roomTone] : null;

  const isFileProtocol =
    typeof window !== 'undefined' && window.location.protocol === 'file:';
  const showMaskOverlays = Boolean(lighting && !isFileProtocol);

  const maskStyle: CSSProperties = {
    maskImage: `url("${src}")`,
    WebkitMaskImage: `url("${src}")`,
    maskSize: '100% 100%',
    WebkitMaskSize: '100% 100%',
    maskRepeat: 'no-repeat',
    WebkitMaskRepeat: 'no-repeat',
  };

  if (sprinting) {
    return (
      <div
        className={`pointer-events-none select-none flex items-end justify-center ${className}`}
        style={style}
      >
        <div className="relative inline-flex max-h-full max-w-full items-end justify-center animate-robot-sprint">
          <div
            aria-hidden="true"
            className="absolute -bottom-[2%] left-1/2 h-[10%] w-[78%] -translate-x-1/2 rounded-full bg-black/85 blur-[6px]"
          />
          <img
            src={src}
            alt={alt}
            draggable={false}
            referrerPolicy="no-referrer"
            style={lighting ? { filter: lighting.filter } : undefined}
            className={`max-h-full max-w-full h-auto w-auto object-contain ${imgClassName}`}
          />
          {showMaskOverlays && lighting && (
            <div
              aria-hidden="true"
              style={{ ...maskStyle, background: lighting.shadeOverlay }}
              className="pointer-events-none absolute inset-0"
            />
          )}
        </div>
      </div>
    );
  }

  const bodyStyle: CSSProperties = {
    clipPath: contour.bodyPolygon,
    WebkitClipPath: contour.bodyPolygon,
    ...(lighting ? { filter: lighting.filter } : {}),
  };

  const headStyle: CSSProperties = {
    clipPath: contour.headPolygon,
    WebkitClipPath: contour.headPolygon,
    transformOrigin: `50% ${contour.pivotY}%`,
    animationDelay: `${servoDelaySec}s`,
    ...(lighting ? { filter: lighting.filter } : {}),
  };

  const neckStyle: CSSProperties = {
    left: `${contour.neckLeftPct}%`,
    top: `${contour.neckTopPct}%`,
    width: `${contour.neckWidthPct}%`,
    height: `${contour.neckHeightPct}%`,
    background:
      'linear-gradient(90deg, #0b0d12 0%, #232732 28%, #10131a 50%, #232732 72%, #0b0d12 100%)',
  };

  return (
    <div
      className={`pointer-events-none select-none flex items-end justify-center ${className}`}
      style={style}
    >
      {/* Shared pixel-locked 3:4 coordinate box sized by the exact natural aspect ratio */}
      <div className="relative inline-flex max-h-full max-w-full items-end justify-center">
        {/* In-flow invisible sizer forces exact rendered pixel bounds for every stacked layer */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          className="invisible block h-auto w-auto max-h-full max-w-full select-none"
        />

        {/* GROUNDED TWO-TIER FLOOR CONTACT SHADOW — eliminates floating cutout look */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[2.5%] left-1/2 h-[11%] w-[78%] rounded-full bg-black/75 blur-[8px]"
          style={{
            transform: `translateX(calc(-50% + ${lighting?.shadowOffsetX ?? '0%'})) scaleX(${
              lighting?.shadowScaleX ?? 1
            })`,
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-[0.8%] left-1/2 h-[4.5%] w-[60%] -translate-x-1/2 rounded-full bg-black/92 blur-[2.5px]"
        />

        {/* DARK STEEL NECK SOCKET — hidden behind jaw, fills interior during slow head tilts */}
        <div
          aria-hidden="true"
          style={neckStyle}
          className="absolute rounded-[40%] border border-black/80 shadow-inner"
        />

        {/* RIGID LOCKED ROBOTIC BODY — shoulders, bowtie, torso, arms, legs stay 100% connected & still */}
        <img
          src={src}
          alt={alt}
          draggable={false}
          referrerPolicy="no-referrer"
          style={bodyStyle}
          className={`absolute inset-0 h-full w-full object-contain ${imgClassName}`}
        />

        {/* CONTOURED NECK-HINGED HEAD — slow subtle servo tilt anchored tightly on the neck hinge */}
        <img
          src={src}
          alt=""
          aria-hidden="true"
          draggable={false}
          referrerPolicy="no-referrer"
          style={headStyle}
          className={`absolute inset-0 h-full w-full object-contain ${
            stillHead ? '' : 'animate-robot-head-servo'
          } ${imgClassName}`}
        />

        {/* SILHOUETTE-MASKED ROOM AMBIENT OCCLUSION & FLOOR SHADOW GRADIENT */}
        {showMaskOverlays && lighting && (
          <>
            <div
              aria-hidden="true"
              style={{ ...maskStyle, background: lighting.shadeOverlay }}
              className="pointer-events-none absolute inset-0"
            />
            <div
              aria-hidden="true"
              style={{ ...maskStyle, background: lighting.rimOverlay }}
              className="pointer-events-none absolute inset-0 mix-blend-screen opacity-85"
            />
          </>
        )}
      </div>
    </div>
  );
}

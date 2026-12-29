import type { CSSProperties } from 'react';

export type SuitVariant =
  | 'bear-rust'
  | 'bear-golden'
  | 'bunny-indigo'
  | 'bunny-moss'
  | 'chicken-yellow'
  | 'fox-crimson';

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
 * Renders a heavy, connected, mechanical animatronic suit:
 * - Invisible in-flow sizer guarantees ALL layers share the EXACT same 3:4 pixel coordinate frame
 *   so head and body can NEVER horizontally drift or disconnect at any screen size.
 * - Static body polygon preserves shoulders, arms, torso, bowtie, and legs 100% intact.
 * - Dark steel neck socket behind the jaw prevents empty gaps during tilts.
 * - Contoured head polygon pivots smoothly around its neck hinge with slow servo pauses.
 */
export function RoboticSuit({
  src,
  alt,
  species,
  variant,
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

  if (sprinting) {
    return (
      <div
        className={`pointer-events-none select-none flex items-end justify-center ${className}`}
        style={style}
      >
        <img
          src={src}
          alt={alt}
          draggable={false}
          referrerPolicy="no-referrer"
          className={`max-h-full max-w-full h-auto w-auto object-contain animate-robot-sprint ${imgClassName}`}
        />
      </div>
    );
  }

  const bodyStyle: CSSProperties = {
    clipPath: contour.bodyPolygon,
    WebkitClipPath: contour.bodyPolygon,
  };

  const headStyle: CSSProperties = {
    clipPath: contour.headPolygon,
    WebkitClipPath: contour.headPolygon,
    transformOrigin: `50% ${contour.pivotY}%`,
    animationDelay: `${servoDelaySec}s`,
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
      </div>
    </div>
  );
}

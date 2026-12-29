export type GameMode = 'GAME' | 'STUDIO';

export type GameState =
  | 'TITLE_MENU'
  | 'NIGHT_INTRO'
  | 'PLAYING'
  | 'POWER_OUTAGE'
  | 'JUMPSCARE'
  | 'GAME_OVER'
  | 'VICTORY';

export type CamId =
  | '1A'
  | '1B'
  | '1C'
  | '2A'
  | '2B'
  | '3'
  | '4A'
  | '4B'
  | '5'
  | '6'
  | '7';

export type DoorSide = 'left' | 'right';

export type AnimatronicId = 'dustin' | 'stalker' | 'chicken' | 'watcher' | 'golden';

export interface CameraDef {
  id: CamId;
  shortLabel: string;
  name: string;
  src: string;
  audioOnly?: boolean;
  transformClass?: string;
  filterClass?: string;
  mapX: number; // % in map box
  mapY: number; // % in map box
  mapW: number;
  mapH: number;
  btnX: number;
  btnY: number;
  isPirateCove?: boolean;
}

export interface AnimatronicLocations {
  /** Rusted Bear (Stage Leader -> East Hall -> Right Door) */
  dustin: CamId | 'RIGHT_DOOR';
  /** Indigo Bunny (Left Flank -> West Hall -> Left Door) */
  stalker: CamId | 'LEFT_DOOR';
  /** Yellow Chicken (Right Flank -> Restrooms -> Kitchen -> East Hall -> Right Door) */
  chicken: CamId | 'RIGHT_DOOR';
  /** Crimson Fox (Pirate Cove 0..3 -> Sprinting 2A -> Left Door) */
  watcherStage: 0 | 1 | 2 | 3;
  watcherSprinting: boolean;
  watcherSprintTimer: number;
  /** Rare Golden Bear hallucination in office / corner cam */
  goldenActive: boolean;
  goldenPosterCam: boolean;
}

export interface NightConfig {
  night: 1 | 2 | 3 | 4 | 5;
  label: string;
  subtitle: string;
  hourDurationSec: number;
  dustinAiBase: number;
  stalkerAiBase: number;
  chickenAiBase: number;
  watcherAiBase: number;
  powerDrainMultiplier: number;
}

export interface GameStats {
  night: number;
  powerRemaining: number;
  doorsClosedCount: number;
  camsCheckedCount: number;
  blockedAttacks: number;
  hourReached: number;
  killer: AnimatronicId | 'outage' | null;
}

export interface CutoutSet {
  bearRust: string;
  bearGolden: string;
  bunnyIndigo: string;
  bunnyMoss: string;
  chickenYellow: string;
  foxCrimson: string;
  jumpscareBear: string;
  jumpscareBunny: string;
  jumpscareBearGrab: string;
  jumpscareBunnyGrab: string;
  jumpscareRustGrab: string;
  jumpscareBunnyDroolGrab: string;
  jumpscareChickenGrab: string;
  jumpscareFoxGrab: string;
  jumpscareGoldenGrab: string;
  jumpscareBlackoutGrab: string;
  portrait: string;
}

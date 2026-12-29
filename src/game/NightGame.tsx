import { Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { CameraMonitor } from './CameraMonitor';
import {
  CHICKEN_PATH,
  CUTOUT_SPRITES,
  DUSTIN_PATH,
  NIGHT_CONFIGS,
  RAW_SPRITES,
  STALKER_PATH,
  formatShiftHour,
} from './constants';
import { JumpscareView } from './JumpscareView';
import { MobileLandscapeGuard, tryForceLandscape } from './MobileLandscapeGuard';
import { OfficeView } from './OfficeView';
import { soundEngine } from './soundEngine';
import { StaticOverlay } from './StaticOverlay';
import { TitleScreen } from './TitleScreen';
import type {
  AnimatronicId,
  AnimatronicLocations,
  CamId,
  CutoutSet,
  DoorSide,
  GameState,
  GameStats,
  NightConfig,
} from './types';

const STORAGE_KEY = 'bearsuit_best_night_cleared';

interface NightGameProps {
  onOpenStudio: () => void;
}

const INITIAL_LOCATIONS: AnimatronicLocations = {
  dustin: '1A',
  stalker: '1A',
  chicken: '1A',
  watcherStage: 0,
  watcherSprinting: false,
  watcherSprintTimer: 0,
  goldenActive: false,
  goldenPosterCam: false,
};

export function NightGame({ onOpenStudio }: NightGameProps) {
  const [cutouts] = useState<CutoutSet>({
    bearRust: CUTOUT_SPRITES.bearRust,
    bearGolden: CUTOUT_SPRITES.bearGolden,
    bunnyIndigo: CUTOUT_SPRITES.bunnyIndigo,
    bunnyMoss: CUTOUT_SPRITES.bunnyMoss,
    chickenYellow: CUTOUT_SPRITES.chickenYellow,
    foxCrimson: CUTOUT_SPRITES.foxCrimson,
    jumpscareBear: RAW_SPRITES.jumpscareBear,
    jumpscareBunny: RAW_SPRITES.jumpscareBunny,
    jumpscareBearGrab: RAW_SPRITES.jumpscareBearGrab,
    jumpscareBunnyGrab: RAW_SPRITES.jumpscareBunnyGrab,
    jumpscareRustGrab: RAW_SPRITES.jumpscareRustGrab,
    jumpscareBunnyDroolGrab: RAW_SPRITES.jumpscareBunnyDroolGrab,
    jumpscareChickenGrab: RAW_SPRITES.jumpscareChickenGrab,
    jumpscareFoxGrab: RAW_SPRITES.jumpscareFoxGrab,
    jumpscareGoldenGrab: RAW_SPRITES.jumpscareGoldenGrab,
    jumpscareBlackoutGrab: RAW_SPRITES.jumpscareBlackoutGrab,
    portrait: CUTOUT_SPRITES.portrait,
  });

  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [isPreviewScare, setIsPreviewScare] = useState(false);
  const [selectedNight, setSelectedNight] = useState<NightConfig>(NIGHT_CONFIGS[0]);
  const [bestNightCleared, setBestNightCleared] = useState<number>(() => {
    try {
      const saved = Number(window.localStorage.getItem(STORAGE_KEY) || '0');
      return Number.isFinite(saved) ? Math.max(0, Math.min(5, saved)) : 0;
    } catch {
      return 0;
    }
  });

  const [muted, setMuted] = useState(false);
  const [panNormalized, setPanNormalized] = useState(0);
  const [portraitPaused, setPortraitPaused] = useState(false);

  // Interactive office state
  const [leftDoorClosed, setLeftDoorClosed] = useState(false);
  const [rightDoorClosed, setRightDoorClosed] = useState(false);
  const [leftLightOn, setLeftLightOn] = useState(false);
  const [rightLightOn, setRightLightOn] = useState(false);
  const [camOpen, setCamOpen] = useState(false);
  const [activeCam, setActiveCam] = useState<CamId>('1A');
  const [glitchBurst, setGlitchBurst] = useState(false);
  const [slamTick, setSlamTick] = useState(0);

  // Core simulation display state
  const [power, setPower] = useState(100);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [locations, setLocations] = useState<AnimatronicLocations>(INITIAL_LOCATIONS);
  const [killer, setKiller] = useState<AnimatronicId | 'outage' | null>(null);
  const [victoryClockRolled, setVictoryClockRolled] = useState(false);
  const [stats, setStats] = useState<GameStats>({
    night: 1,
    powerRemaining: 100,
    doorsClosedCount: 0,
    camsCheckedCount: 0,
    blockedAttacks: 0,
    hourReached: 0,
    killer: null,
  });

  // Mutable refs for crisp interval simulation without stale closures
  const stateRef = useRef({
    gameState: 'TITLE_MENU' as GameState,
    night: NIGHT_CONFIGS[0],
    leftDoorClosed: false,
    rightDoorClosed: false,
    leftLightOn: false,
    rightLightOn: false,
    camOpen: false,
    activeCam: '1A' as CamId,
    power: 100,
    elapsedSec: 0,
    dustinIdx: 0,
    stalkerIdx: 0,
    chickenIdx: 0,
    dustinDoorWait: 0,
    stalkerDoorWait: 0,
    chickenDoorWait: 0,
    watcherStage: 0 as 0 | 1 | 2 | 3,
    watcherSprinting: false,
    watcherSprintTimer: 0,
    watcherCooldown: 0,
    goldenPosterCam: false,
    goldenActive: false,
    goldenKillTimer: 0,
    lastCamCloseWatcherCheck: 0,
    seenLeftThreat: false,
    seenRightThreat: false,
    doorsClosedCount: 0,
    camsCheckedCount: 0,
    blockedAttacks: 0,
    aiTickAccum: 0,
    kitchenTickAccum: 0,
    outageTimer: 0,
    outageKillAt: 8,
  });

  const outageMusicTimerRef = useRef<number | null>(null);
  const previewScareIdxRef = useRef(0);
  const touchPanRef = useRef<{ startX: number; startPan: number } | null>(null);
  const panNormalizedRef = useRef(0);

  // Keep stateRef synced
  useEffect(() => {
    stateRef.current.gameState = gameState;
    stateRef.current.night = selectedNight;
    stateRef.current.leftDoorClosed = leftDoorClosed;
    stateRef.current.rightDoorClosed = rightDoorClosed;
    stateRef.current.leftLightOn = leftLightOn;
    stateRef.current.rightLightOn = rightLightOn;
    stateRef.current.camOpen = camOpen;
    stateRef.current.activeCam = activeCam;
  }, [gameState, selectedNight, leftDoorClosed, rightDoorClosed, leftLightOn, rightLightOn, camOpen, activeCam]);

  useEffect(() => {
    panNormalizedRef.current = panNormalized;
  }, [panNormalized]);

  // Start lobby audio immediately on load if allowed, and unlock on first valid user gesture
  useEffect(() => {
    soundEngine.setThemeMusic('lobby', 1);
    soundEngine.unlock();

    const events: Array<keyof WindowEventMap> = [
      'pointerdown',
      'mousedown',
      'touchstart',
      'click',
      'keydown',
    ];

    const cleanup = () => {
      events.forEach((evt) => window.removeEventListener(evt, handleGesture, true));
    };

    const handleGesture = () => {
      soundEngine.unlock();
      if (soundEngine.isRunning()) {
        cleanup();
      }
    };

    if (!soundEngine.isRunning()) {
      events.forEach((evt) =>
        window.addEventListener(evt, handleGesture, { capture: true, passive: true })
      );
    }

    return cleanup;
  }, []);

  // Keep creepy lobby theme music strictly on the title screen
  useEffect(() => {
    if (gameState === 'TITLE_MENU') {
      soundEngine.setThemeMusic('lobby', 1);
    } else {
      soundEngine.setThemeMusic('off');
    }
  }, [gameState]);

  // Clean up audio and pending outage timers on unmount
  useEffect(() => {
    return () => {
      if (outageMusicTimerRef.current !== null) {
        window.clearTimeout(outageMusicTimerRef.current);
      }
      soundEngine.setThemeMusic('off');
      soundEngine.stopMusicBox();
      soundEngine.setOfficeAmbient(false);
      soundEngine.setLightBuzz(false);
    };
  }, []);

  const triggerJumpscare = useCallback((who: AnimatronicId | 'outage', previewOnly = false) => {
    const s = stateRef.current;
    if (!previewOnly && (s.gameState === 'JUMPSCARE' || s.gameState === 'GAME_OVER' || s.gameState === 'VICTORY')) {
      return;
    }
    soundEngine.unlock();
    const hourReached = Math.min(5, Math.floor(s.elapsedSec / s.night.hourDurationSec));
    if (!previewOnly) {
      setStats({
        night: s.night.night,
        powerRemaining: Math.max(0, Math.floor(s.power)),
        doorsClosedCount: s.doorsClosedCount,
        camsCheckedCount: s.camsCheckedCount,
        blockedAttacks: s.blockedAttacks,
        hourReached,
        killer: who,
      });
    }
    setIsPreviewScare(previewOnly);
    setKiller(who);
    setCamOpen(false);
    setLeftLightOn(false);
    setRightLightOn(false);
    setGameState('JUMPSCARE');
    s.gameState = 'JUMPSCARE';
    soundEngine.playJumpscare(who);
  }, []);

  const startShift = useCallback((nightCfg: NightConfig) => {
    if (outageMusicTimerRef.current !== null) {
      window.clearTimeout(outageMusicTimerRef.current);
      outageMusicTimerRef.current = null;
    }
    void tryForceLandscape();
    soundEngine.unlock();
    soundEngine.setThemeMusic('off');
    soundEngine.stopMusicBox();
    soundEngine.setLightBuzz(false);

    const s = stateRef.current;
    s.night = nightCfg;
    s.leftDoorClosed = false;
    s.rightDoorClosed = false;
    s.leftLightOn = false;
    s.rightLightOn = false;
    s.camOpen = false;
    s.activeCam = '1A';
    s.power = 100;
    s.elapsedSec = 0;
    s.dustinIdx = 0;
    s.stalkerIdx = 0;
    s.chickenIdx = 0;
    s.dustinDoorWait = 0;
    s.stalkerDoorWait = 0;
    s.chickenDoorWait = 0;
    s.watcherStage = 0;
    s.watcherSprinting = false;
    s.watcherSprintTimer = 0;
    s.watcherCooldown = 0;
    s.goldenPosterCam = false;
    s.goldenActive = false;
    s.goldenKillTimer = 0;
    s.seenLeftThreat = false;
    s.seenRightThreat = false;
    s.doorsClosedCount = 0;
    s.camsCheckedCount = 0;
    s.blockedAttacks = 0;
    s.aiTickAccum = 0;
    s.kitchenTickAccum = 0;
    s.outageTimer = 0;
    s.outageKillAt = 6.5 + Math.random() * 4.5;

    setSelectedNight(nightCfg);
    setIsPreviewScare(false);
    setLeftDoorClosed(false);
    setRightDoorClosed(false);
    setLeftLightOn(false);
    setRightLightOn(false);
    setCamOpen(false);
    setActiveCam('1A');
    setPower(100);
    setElapsedSec(0);
    setPanNormalized(0);
    setLocations(INITIAL_LOCATIONS);
    setKiller(null);
    setVictoryClockRolled(false);
    setGameState('NIGHT_INTRO');
    s.gameState = 'NIGHT_INTRO';
    soundEngine.playCamSwitch();
  }, []);

  // Brief classic "12:00 AM / Night X" intro card before gameplay starts
  useEffect(() => {
    if (gameState !== 'NIGHT_INTRO') return;
    const t = window.setTimeout(() => {
      setGameState('PLAYING');
      stateRef.current.gameState = 'PLAYING';
      soundEngine.setOfficeAmbient(true, 1);
    }, 1800);
    return () => window.clearTimeout(t);
  }, [gameState]);

  // Victory 5:59 AM -> 6:00 AM clock roll animation
  useEffect(() => {
    if (gameState !== 'VICTORY') return;
    const t = window.setTimeout(() => setVictoryClockRolled(true), 450);
    return () => window.clearTimeout(t);
  }, [gameState]);

  const toggleMute = useCallback(() => {
    soundEngine.unlock();
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      return next;
    });
  }, []);

  const toggleDoor = useCallback((side: DoorSide) => {
    const s = stateRef.current;
    if (s.gameState !== 'PLAYING') return;
    soundEngine.unlock();
    soundEngine.playDoorSlam();
    setSlamTick((t) => t + 1);
    if (side === 'left') {
      const next = !s.leftDoorClosed;
      s.leftDoorClosed = next;
      setLeftDoorClosed(next);
      if (next) s.doorsClosedCount += 1;
    } else {
      const next = !s.rightDoorClosed;
      s.rightDoorClosed = next;
      setRightDoorClosed(next);
      if (next) s.doorsClosedCount += 1;
    }
  }, []);

  const toggleLight = useCallback((side: DoorSide) => {
    const s = stateRef.current;
    if (s.gameState !== 'PLAYING') return;
    soundEngine.unlock();

    if (side === 'left') {
      const next = !s.leftLightOn;
      s.leftLightOn = next;
      s.rightLightOn = false;
      setLeftLightOn(next);
      setRightLightOn(false);
      soundEngine.setLightBuzz(next);

      if (next && STALKER_PATH[s.stalkerIdx] === 'LEFT_DOOR' && !s.seenLeftThreat) {
        s.seenLeftThreat = true;
        soundEngine.playDoorScareStinger();
      }
    } else {
      const next = !s.rightLightOn;
      s.rightLightOn = next;
      s.leftLightOn = false;
      setRightLightOn(next);
      setLeftLightOn(false);
      soundEngine.setLightBuzz(next);

      const rightOccupied =
        DUSTIN_PATH[s.dustinIdx] === 'RIGHT_DOOR' ||
        CHICKEN_PATH[s.chickenIdx] === 'RIGHT_DOOR';
      if (next && rightOccupied && !s.seenRightThreat) {
        s.seenRightThreat = true;
        soundEngine.playDoorScareStinger();
      }
    }
  }, []);

  const toggleCam = useCallback(() => {
    const s = stateRef.current;
    if (s.gameState !== 'PLAYING') return;
    soundEngine.unlock();
    const opening = !s.camOpen;
    s.camOpen = opening;
    setCamOpen(opening);
    soundEngine.playCamFlip(opening);

    if (opening) {
      s.leftLightOn = false;
      s.rightLightOn = false;
      setLeftLightOn(false);
      setRightLightOn(false);
      soundEngine.setLightBuzz(false);
      s.camsCheckedCount += 1;

      // Raising the monitor banishes Golden Bear!
      if (s.goldenActive) {
        s.goldenActive = false;
        s.goldenPosterCam = false;
        s.goldenKillTimer = 0;
        s.blockedAttacks += 1;
      }

      setGlitchBurst(true);
      window.setTimeout(() => setGlitchBurst(false), 220);
    } else {
      s.lastCamCloseWatcherCheck = Math.max(0.75, 2.0 - s.night.night * 0.25);
      // Lowering monitor right after seeing Golden Bear on CAM 2B spawns him in your office!
      if (s.goldenPosterCam) {
        s.goldenPosterCam = false;
        s.goldenActive = true;
        s.goldenKillTimer = Math.max(1.55, 3.0 - (s.night.night - 1) * 0.35);
        soundEngine.playDoorScareStinger();
      }
    }
  }, []);

  const selectCam = useCallback((camId: CamId) => {
    const s = stateRef.current;
    if (s.gameState !== 'PLAYING') return;
    soundEngine.unlock();
    s.activeCam = camId;
    setActiveCam(camId);
    s.camsCheckedCount += 1;
    soundEngine.playCamSwitch();
    setGlitchBurst(true);
    window.setTimeout(() => setGlitchBurst(false), 180);

    // Trigger immediate sprint alarm if you catch Crimson Fox gone on West Hall!
    if (camId === '2A' && s.watcherSprinting) {
      soundEngine.playFootsteps();
      s.watcherSprintTimer = Math.min(s.watcherSprintTimer, Math.max(1.8, 2.9 - s.night.night * 0.2));
    }

    // Rare Golden Bear poster hallucination chance on CAM 2B scales per night
    if (camId === '2B' && STALKER_PATH[s.stalkerIdx] !== '2B' && !s.goldenActive) {
      const chance = Math.min(0.48, 0.14 + (s.night.night - 1) * 0.08);
      if (Math.random() < chance) {
        s.goldenPosterCam = true;
        soundEngine.playCreepyLaugh();
      } else {
        s.goldenPosterCam = false;
      }
    }
  }, []);

  const handlePosterHonk = useCallback(() => {
    soundEngine.unlock();
    soundEngine.playNoseHonk();
  }, []);

  // Main simulation tick (10Hz crisp game loop; pauses safely if mobile user rotates upright)
  useEffect(() => {
    if (portraitPaused) return;
    if (gameState !== 'PLAYING' && gameState !== 'POWER_OUTAGE') return;

    const interval = window.setInterval(() => {
      const s = stateRef.current;
      const dt = 0.1;

      if (s.gameState === 'POWER_OUTAGE') {
        s.outageTimer += dt;
        if (s.outageTimer >= s.outageKillAt) {
          triggerJumpscare('outage');
        }
        return;
      }

      if (s.gameState !== 'PLAYING') return;

      // 1. Advance shift clock
      s.elapsedSec += dt;
      setElapsedSec(s.elapsedSec);

      const currentHour = Math.floor(s.elapsedSec / s.night.hourDurationSec);
      const totalShiftSec = s.night.hourDurationSec * 6;

      soundEngine.setOfficeAmbient(true, 1 + Math.min(0.65, currentHour * 0.12));

      if (s.elapsedSec >= totalShiftSec) {
        s.gameState = 'VICTORY';
        setStats({
          night: s.night.night,
          powerRemaining: Math.max(0, Math.floor(s.power)),
          doorsClosedCount: s.doorsClosedCount,
          camsCheckedCount: s.camsCheckedCount,
          blockedAttacks: s.blockedAttacks,
          hourReached: 6,
          killer: null,
        });
        setCamOpen(false);
        setLeftLightOn(false);
        setRightLightOn(false);
        setGameState('VICTORY');
        soundEngine.playVictoryChime();
        setBestNightCleared((prev) => {
          const next = Math.max(prev, s.night.night);
          try {
            window.localStorage.setItem(STORAGE_KEY, String(next));
          } catch {
            // ignore storage errors
          }
          return next;
        });
        return;
      }

      // 2. Power drain
      const usageBars =
        1 +
        (s.leftDoorClosed ? 1 : 0) +
        (s.rightDoorClosed ? 1 : 0) +
        (s.leftLightOn || s.rightLightOn ? 1 : 0) +
        (s.camOpen ? 1 : 0);

      const drainPerSec = (0.16 + (usageBars - 1) * 0.24) * s.night.powerDrainMultiplier;
      s.power = Math.max(0, s.power - drainPerSec * dt);
      setPower(s.power);

      if (s.power <= 0) {
        s.gameState = 'POWER_OUTAGE';
        s.leftDoorClosed = false;
        s.rightDoorClosed = false;
        s.leftLightOn = false;
        s.rightLightOn = false;
        s.camOpen = false;
        s.goldenActive = false;
        s.outageTimer = 0;
        s.outageKillAt = 6.2 + Math.random() * 4.5;
        setLeftDoorClosed(false);
        setRightDoorClosed(false);
        setLeftLightOn(false);
        setRightLightOn(false);
        setCamOpen(false);
        setPanNormalized(-0.82);
        setGameState('POWER_OUTAGE');
        soundEngine.setLightBuzz(false);
        soundEngine.setOfficeAmbient(false);
        soundEngine.playPowerDown();
        if (outageMusicTimerRef.current !== null) {
          window.clearTimeout(outageMusicTimerRef.current);
        }
        outageMusicTimerRef.current = window.setTimeout(() => {
          outageMusicTimerRef.current = null;
          if (stateRef.current.gameState === 'POWER_OUTAGE') {
            soundEngine.startMusicBox();
          }
        }, 1800);
        return;
      }

      // 3. Golden Bear office stare countdown (raise monitor to banish him!)
      if (s.goldenActive) {
        s.goldenKillTimer -= dt;
        if (s.goldenKillTimer <= 0) {
          triggerJumpscare('golden');
          return;
        }
      }

      // 4. Kitchen audio clatter ambience (Rusted Bear or Yellow Chicken)
      s.kitchenTickAccum += dt;
      if (s.kitchenTickAccum >= 2.2) {
        s.kitchenTickAccum = 0;
        const inKitchen =
          DUSTIN_PATH[s.dustinIdx] === '6' || CHICKEN_PATH[s.chickenIdx] === '6';
        if (inKitchen && s.camOpen && s.activeCam === '6') {
          soundEngine.playKitchenClatter();
        }
      }

      // 5. Moss Bunny Pirate Cove sprint timer
      if (s.lastCamCloseWatcherCheck > 0) {
        s.lastCamCloseWatcherCheck = Math.max(0, s.lastCamCloseWatcherCheck - dt);
      }
      if (s.watcherCooldown > 0) {
        s.watcherCooldown = Math.max(0, s.watcherCooldown - dt);
      }

      if (s.watcherSprinting) {
        s.watcherSprintTimer -= dt;
        if (s.watcherSprintTimer <= 0) {
          if (s.leftDoorClosed) {
            soundEngine.playDoorBang();
            setSlamTick((t) => t + 1);
            const bangPenalty = 3 + s.night.night + Math.min(4, s.blockedAttacks);
            s.power = Math.max(0, s.power - bangPenalty);
            s.blockedAttacks += 1;
            s.watcherSprinting = false;
            s.watcherStage = 0;
            s.watcherCooldown = Math.max(6, 13 - s.night.night * 1.4);
            setPower(s.power);
          } else {
            triggerJumpscare('watcher');
            return;
          }
        }
      }

      // 6. Door attack wait timers tighten sharply on harder nights; blocked suits stay closer on Nights 3+
      const openDoorLimit = Math.max(2.3, 6.2 - s.night.night * 0.78);
      const closedDoorWait = Math.max(2.6, 4.6 - s.night.night * 0.35);
      const retreatIdx = s.night.night >= 4 ? 3 : s.night.night >= 3 ? 2 : 1;

      if (STALKER_PATH[s.stalkerIdx] === 'LEFT_DOOR') {
        s.stalkerDoorWait += dt;
        const limit = s.leftDoorClosed ? closedDoorWait : openDoorLimit;
        if (s.stalkerDoorWait >= limit) {
          if (s.leftDoorClosed) {
            s.stalkerIdx = retreatIdx;
            s.stalkerDoorWait = 0;
            s.seenLeftThreat = false;
            s.blockedAttacks += 1;
            soundEngine.playFootsteps();
          } else {
            triggerJumpscare('stalker');
            return;
          }
        }
      }

      if (DUSTIN_PATH[s.dustinIdx] === 'RIGHT_DOOR') {
        s.dustinDoorWait += dt;
        const limit = s.rightDoorClosed
          ? Math.max(2.4, closedDoorWait - 0.2)
          : Math.max(2.0, openDoorLimit - 0.3);
        if (s.dustinDoorWait >= limit) {
          if (s.rightDoorClosed) {
            s.dustinIdx = Math.min(4, retreatIdx + 1);
            s.dustinDoorWait = 0;
            s.seenRightThreat = CHICKEN_PATH[s.chickenIdx] === 'RIGHT_DOOR';
            s.blockedAttacks += 1;
            soundEngine.playCreepyLaugh();
          } else {
            triggerJumpscare('dustin');
            return;
          }
        }
      }

      if (CHICKEN_PATH[s.chickenIdx] === 'RIGHT_DOOR') {
        s.chickenDoorWait += dt;
        const limit = s.rightDoorClosed ? closedDoorWait : openDoorLimit;
        if (s.chickenDoorWait >= limit) {
          if (s.rightDoorClosed) {
            s.chickenIdx = retreatIdx;
            s.chickenDoorWait = 0;
            s.seenRightThreat = DUSTIN_PATH[s.dustinIdx] === 'RIGHT_DOOR';
            s.blockedAttacks += 1;
            soundEngine.playFootsteps();
          } else {
            triggerJumpscare('chicken');
            return;
          }
        }
      }

      // 7. Periodic AI movement opportunity checks — faster cadence & stronger hourly escalation per night
      const aiTickInterval = Math.max(2.9, 4.4 - (s.night.night - 1) * 0.35);
      s.aiTickAccum += dt;
      if (s.aiTickAccum >= aiTickInterval) {
        s.aiTickAccum = 0;

        const hourBonus =
          currentHour >= 5 ? 4 : currentHour >= 4 ? 3 : currentHour >= 3 ? 2 : currentHour >= 2 ? 1 : 0;
        const stalkerBonus = hourBonus;
        const chickenBonus = currentHour >= 5 ? 4 : currentHour >= 4 ? 3 : currentHour >= 3 ? 2 : currentHour >= 2 ? 1 : 0;
        const watcherBonus = currentHour >= 5 ? 3 : currentHour >= 4 ? 2 : currentHour >= 3 ? 1 : 0;
        const dustinBonus = currentHour >= 5 ? 3 : currentHour >= 4 ? 2 : currentHour >= 3 ? 1 : 0;

        if (STALKER_PATH[s.stalkerIdx] !== 'LEFT_DOOR') {
          const stalkerAi = Math.min(20, s.night.stalkerAiBase + stalkerBonus);
          if (stalkerAi > 0 && Math.random() * 20 < stalkerAi) {
            s.stalkerIdx = Math.min(STALKER_PATH.length - 1, s.stalkerIdx + 1);
            if (STALKER_PATH[s.stalkerIdx] === 'LEFT_DOOR') {
              s.stalkerDoorWait = 0;
              s.seenLeftThreat = false;
              soundEngine.playFootsteps();
            } else if (s.camOpen) {
              setGlitchBurst(true);
              window.setTimeout(() => setGlitchBurst(false), 180);
            }
          }
        }

        // Yellow Chicken (Chica role): East flank route -> Kitchen -> Right Door
        if (CHICKEN_PATH[s.chickenIdx] !== 'RIGHT_DOOR') {
          const chickenAi = Math.min(20, s.night.chickenAiBase + chickenBonus);
          if (chickenAi > 0 && Math.random() * 20 < chickenAi) {
            s.chickenIdx = Math.min(CHICKEN_PATH.length - 1, s.chickenIdx + 1);
            if (CHICKEN_PATH[s.chickenIdx] === 'RIGHT_DOOR') {
              s.chickenDoorWait = 0;
              s.seenRightThreat = false;
              soundEngine.playFootsteps();
            } else if (s.camOpen) {
              setGlitchBurst(true);
              window.setTimeout(() => setGlitchBurst(false), 180);
            }
          }
        }

        // Rusted Bear (Freddy role): Quiet Night 1 (unless power runs out), relentless Nights 2-5
        // Watching him directly on his camera FREEZES him in place!
        if (DUSTIN_PATH[s.dustinIdx] !== 'RIGHT_DOOR' && s.night.dustinAiBase > 0) {
          const dustinAi = Math.min(20, s.night.dustinAiBase + dustinBonus);
          const watchedCurrentCam = s.camOpen && s.activeCam === DUSTIN_PATH[s.dustinIdx];
          if (!watchedCurrentCam && Math.random() * 20 < dustinAi) {
            s.dustinIdx = Math.min(DUSTIN_PATH.length - 1, s.dustinIdx + 1);
            soundEngine.playCreepyLaugh();
            if (DUSTIN_PATH[s.dustinIdx] === 'RIGHT_DOOR') {
              s.dustinDoorWait = 0;
              s.seenRightThreat = false;
            }
            if (s.camOpen) {
              setGlitchBurst(true);
              window.setTimeout(() => setGlitchBurst(false), 200);
            }
          }
        }

        // Crimson Fox (Foxy role): frozen while watching camera monitor (or briefly after lowering), sprints faster on higher nights
        const watchingCove = s.camOpen && s.activeCam === '1C';
        const lockedByCamera =
          watchingCove ||
          (s.camOpen && s.night.night <= 3) ||
          s.lastCamCloseWatcherCheck > 0;
        if (!lockedByCamera && !s.watcherSprinting && s.watcherCooldown <= 0) {
          const watcherAi = Math.min(20, s.night.watcherAiBase + watcherBonus);
          if (watcherAi > 0 && Math.random() * 20 < watcherAi) {
            if (s.watcherStage < 3) {
              s.watcherStage = (s.watcherStage + 1) as 0 | 1 | 2 | 3;
              if (s.watcherStage === 3) {
                s.watcherSprinting = true;
                s.watcherSprintTimer = Math.max(3.4, 6.0 - (s.night.night - 1) * 0.65);
                soundEngine.playFootsteps();
              }
            }
          }
        }
      }

      setLocations({
        dustin: DUSTIN_PATH[s.dustinIdx],
        stalker: STALKER_PATH[s.stalkerIdx],
        chicken: CHICKEN_PATH[s.chickenIdx],
        watcherStage: s.watcherStage,
        watcherSprinting: s.watcherSprinting,
        watcherSprintTimer: s.watcherSprintTimer,
        goldenActive: s.goldenActive,
        goldenPosterCam: s.goldenPosterCam,
      });
    }, 100);

    return () => window.clearInterval(interval);
  }, [gameState, portraitPaused, triggerJumpscare]);

  // Mouse edge panning, mobile touch swipe panning & keyboard shortcuts
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const s = stateRef.current;
      if (s.gameState !== 'PLAYING' && s.gameState !== 'POWER_OUTAGE') return;
      if (s.camOpen) return;
      const norm = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const damped = Math.abs(norm) < 0.12 ? 0 : (Math.abs(norm) - 0.12) / 0.88 * Math.sign(norm);
      setPanNormalized(Math.max(-1, Math.min(1, damped)));
    };

    const handleTouchStart = (e: TouchEvent) => {
      const s = stateRef.current;
      if (s.gameState !== 'PLAYING' && s.gameState !== 'POWER_OUTAGE') return;
      if (s.camOpen || e.touches.length !== 1) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest('button')) return;
      touchPanRef.current = {
        startX: e.touches[0].clientX,
        startPan: panNormalizedRef.current,
      };
    };

    const handleTouchMove = (e: TouchEvent) => {
      const drag = touchPanRef.current;
      const s = stateRef.current;
      if (!drag || e.touches.length !== 1) return;
      if ((s.gameState !== 'PLAYING' && s.gameState !== 'POWER_OUTAGE') || s.camOpen) {
        touchPanRef.current = null;
        return;
      }
      const dx = e.touches[0].clientX - drag.startX;
      const next = drag.startPan - dx / Math.max(220, window.innerWidth * 0.42);
      setPanNormalized(Math.max(-1, Math.min(1, next)));
    };

    const handleTouchEnd = () => {
      touchPanRef.current = null;
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;
      if (s.gameState !== 'PLAYING') return;
      const key = e.key.toLowerCase();
      if (key === ' ') {
        e.preventDefault();
        toggleCam();
      } else if (key === 'q') {
        toggleDoor('left');
      } else if (key === 'e') {
        toggleDoor('right');
      } else if (key === 'z') {
        toggleLight('left');
      } else if (key === 'c') {
        toggleLight('right');
      } else if (key === 'a' || key === 'arrowleft') {
        setPanNormalized((p) => Math.max(-1, p - 0.45));
      } else if (key === 'd' || key === 'arrowright') {
        setPanNormalized((p) => Math.min(1, p + 0.45));
      }
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchEnd);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [toggleCam, toggleDoor, toggleLight]);

  const currentHourIdx = Math.floor(elapsedSec / selectedNight.hourDurationSec);
  const usageBars =
    1 +
    (leftDoorClosed ? 1 : 0) +
    (rightDoorClosed ? 1 : 0) +
    (leftLightOn || rightLightOn ? 1 : 0) +
    (camOpen ? 1 : 0);

  let screenView: React.ReactNode;

  if (gameState === 'TITLE_MENU') {
    screenView = (
      <TitleScreen
        selectedNight={selectedNight}
        onSelectNight={(cfg) => {
          if (cfg.night <= bestNightCleared + 1) {
            setSelectedNight(cfg);
          }
        }}
        onStartGame={() => startShift(selectedNight)}
        onPreviewJumpscare={() => {
          const order: Array<AnimatronicId | 'outage'> = [
            'dustin',
            'stalker',
            'chicken',
            'watcher',
            'golden',
            'outage',
          ];
          const who = order[previewScareIdxRef.current % order.length];
          previewScareIdxRef.current = (previewScareIdxRef.current + 1) % order.length;
          triggerJumpscare(who, true);
        }}
        onOpenStudio={() => {
          soundEngine.setOfficeAmbient(false);
          soundEngine.setLightBuzz(false);
          onOpenStudio();
        }}
        onResetProgress={() => {
          setBestNightCleared(0);
          setSelectedNight(NIGHT_CONFIGS[0]);
          try {
            window.localStorage.removeItem(STORAGE_KEY);
          } catch {
            // ignore storage errors
          }
        }}
        muted={muted}
        onToggleMute={toggleMute}
        cutouts={cutouts}
        bestNightCleared={bestNightCleared}
      />
    );
  } else if (gameState === 'NIGHT_INTRO') {
    screenView = (
      <div className="flex h-dvh w-screen flex-col items-center justify-center bg-[#040406] text-white select-none">
        <p className="font-[var(--font-display)] text-5xl sm:text-6xl font-bold tracking-[0.14em]">
          12:00 AM
        </p>
        <p className="mt-3 font-mono text-xl tracking-[0.22em] text-[#d0d6e2]">
          {selectedNight.label}
        </p>
      </div>
    );
  } else if (gameState === 'JUMPSCARE') {
    screenView = (
      <JumpscareView
        killer={killer}
        cutouts={cutouts}
        onComplete={() => {
          if (isPreviewScare) {
            setIsPreviewScare(false);
            setGameState('TITLE_MENU');
            stateRef.current.gameState = 'TITLE_MENU';
          } else {
            setGameState('GAME_OVER');
            stateRef.current.gameState = 'GAME_OVER';
          }
        }}
      />
    );
  } else if (gameState === 'GAME_OVER') {
    const caughtMessage =
      stats.killer === 'outage'
        ? 'Power depleted · Caught by Blackout Bear'
        : stats.killer === 'golden'
        ? 'Stared too long · Caught by Golden Bear'
        : stats.killer === 'watcher'
        ? 'Pirate Cove breach · Caught by Crimson Fox'
        : stats.killer === 'chicken'
        ? 'Right doorway breached · Caught by Yellow Chicken'
        : stats.killer === 'stalker'
        ? 'Left doorway breached · Caught by Indigo Bunny'
        : 'Right doorway breached · Caught by Rusted Bear';

    screenView = (
      <div className="relative flex h-dvh w-screen flex-col items-center justify-center overflow-hidden bg-[#040406] px-6 text-center text-white select-none">
        <div className="pointer-events-none absolute inset-0">
          <StaticOverlay opacity={0.48} />
        </div>
        <div className="pointer-events-none absolute inset-0 crt-scanlines" />
        <div className="pointer-events-none absolute inset-0 crt-vignette" />

        <div className="relative z-20 flex max-w-md flex-col items-center gap-4 sm:gap-5">
          <h2 className="font-[var(--font-display)] text-5xl sm:text-7xl font-bold uppercase tracking-[0.14em] text-[#ef4444]">
            Game Over
          </h2>
          <p className="font-mono text-xs tracking-[0.16em] text-[#d4d9e3]">
            {caughtMessage}
          </p>

          <div className="flex items-center gap-4 border-y border-white/20 py-2.5 sm:py-3 font-mono text-xs tabular-nums text-[#cfd5e1]">
            <span>{selectedNight.label}</span>
            <span aria-hidden="true">·</span>
            <span>Reached {formatShiftHour(stats.hourReached)}</span>
            <span aria-hidden="true">·</span>
            <span>Power {stats.powerRemaining}%</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 sm:pt-2">
            <button
              type="button"
              onClick={() => startShift(selectedNight)}
              className="h-11 rounded-md bg-white px-6 font-[var(--font-display)] text-base font-bold uppercase tracking-[0.14em] text-[#0b0d12] hover:bg-[#e7ebf2] transition-colors cursor-pointer"
            >
              Try Again
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.stopMusicBox();
                soundEngine.setOfficeAmbient(false);
                setGameState('TITLE_MENU');
              }}
              className="h-11 rounded-md border border-white/35 bg-black/60 px-6 font-mono text-xs uppercase tracking-[0.14em] text-white hover:border-white/75 transition-colors cursor-pointer"
            >
              Title Menu
            </button>
          </div>
        </div>
      </div>
    );
  } else if (gameState === 'VICTORY') {
    const nextNightCfg = NIGHT_CONFIGS.find((n) => n.night === selectedNight.night + 1);
    screenView = (
      <div className="relative flex h-dvh w-screen flex-col items-center justify-center overflow-hidden bg-[#040406] px-6 text-center text-white select-none">
        <div className="pointer-events-none absolute inset-0 crt-vignette" />
        <div className="relative z-10 flex flex-col items-center gap-4 sm:gap-5">
          <p className="font-[var(--font-display)] text-6xl sm:text-8xl font-bold tracking-[0.12em] tabular-nums transition-all duration-700">
            {victoryClockRolled ? '6:00 AM' : '5:59 AM'}
          </p>
          <p className="font-mono text-sm uppercase tracking-[0.22em] text-[#f59e0b]">
            {selectedNight.label} Survived
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 border-y border-white/20 py-2.5 sm:py-3 font-mono text-xs tabular-nums text-[#cfd5e1]">
            <span>Power left {stats.powerRemaining}%</span>
            <span aria-hidden="true">·</span>
            <span>Blocked {stats.blockedAttacks}</span>
            <span aria-hidden="true">·</span>
            <span>Cams {stats.camsCheckedCount}</span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1 sm:pt-2">
            {nextNightCfg ? (
              <button
                type="button"
                onClick={() => startShift(nextNightCfg)}
                className="h-11 rounded-md bg-white px-6 font-[var(--font-display)] text-base font-bold uppercase tracking-[0.14em] text-[#0b0d12] hover:bg-[#e7ebf2] transition-colors cursor-pointer"
              >
                Continue to {nextNightCfg.label}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startShift(NIGHT_CONFIGS[0])}
                className="h-11 rounded-md bg-white px-6 font-[var(--font-display)] text-base font-bold uppercase tracking-[0.14em] text-[#0b0d12] hover:bg-[#e7ebf2] transition-colors cursor-pointer"
              >
                Play Again
              </button>
            )}
            <button
              type="button"
              onClick={() => setGameState('TITLE_MENU')}
              className="h-11 rounded-md border border-white/35 bg-black/60 px-6 font-mono text-xs uppercase tracking-[0.14em] text-white hover:border-white/75 transition-colors cursor-pointer"
            >
              Title Menu
            </button>
          </div>
        </div>
      </div>
    );
  } else {
    const isPowerOut = gameState === 'POWER_OUTAGE';

    screenView = (
      <div className="relative h-dvh w-screen overflow-hidden bg-[#040406] text-white select-none touch-none">
        {camOpen && !isPowerOut ? (
          <CameraMonitor
            activeCam={activeCam}
            onSelectCam={selectCam}
            locations={locations}
            cutouts={cutouts}
            glitchBurst={glitchBurst}
          />
        ) : (
          <OfficeView
            panNormalized={panNormalized}
            leftDoorClosed={leftDoorClosed}
            rightDoorClosed={rightDoorClosed}
            leftLightOn={leftLightOn}
            rightLightOn={rightLightOn}
            powerOut={isPowerOut}
            slamTick={slamTick}
            locations={locations}
            cutouts={cutouts}
            onToggleDoor={toggleDoor}
            onToggleLight={toggleLight}
            onPosterHonk={handlePosterHonk}
          />
        )}

        {/* Subtle top-left controls */}
        <div className="fixed left-4 top-3 sm:left-5 sm:top-5 z-40 flex items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-10 w-10 sm:h-9 sm:w-9 items-center justify-center rounded border border-white/25 bg-black/55 text-white/85 hover:border-white/60 hover:bg-black/80 cursor-pointer"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={() => {
              soundEngine.stopMusicBox();
              soundEngine.setOfficeAmbient(false);
              soundEngine.setLightBuzz(false);
              setGameState('TITLE_MENU');
            }}
            className="inline-flex h-10 sm:h-9 items-center rounded border border-white/20 bg-black/50 px-3 font-mono text-[11px] uppercase tracking-wider text-white/75 hover:border-white/55 hover:text-white cursor-pointer"
          >
            Menu
          </button>
        </div>

        {/* Top-Right Digital Clock & Night Readout */}
        {!isPowerOut && (
          <div className="pointer-events-none fixed right-4 top-3 sm:right-7 sm:top-6 z-40 text-right drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            <p className="font-[var(--font-display)] text-3xl sm:text-5xl font-bold leading-none tracking-wide tabular-nums text-white">
              {formatShiftHour(currentHourIdx)}
            </p>
            <p className="mt-1 font-mono text-xs sm:text-sm tracking-[0.16em] text-white/85">
              {selectedNight.label}
            </p>
          </div>
        )}

        {/* Bottom-Left Power Left + Usage Meter */}
        {!isPowerOut && (
          <div className="pointer-events-none fixed bottom-3 left-4 sm:bottom-6 sm:left-7 z-40 flex flex-col gap-1 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
            <p className="font-[var(--font-display)] text-lg sm:text-2xl font-bold tracking-wide text-white tabular-nums">
              Power left: {Math.ceil(power)}%
            </p>
            <div className="flex items-center gap-2">
              <span className="font-[var(--font-display)] text-sm sm:text-base font-bold uppercase tracking-wider text-white/90">
                Usage:
              </span>
              <div className="flex items-center gap-1" aria-label={`Power usage ${usageBars} out of 4`}>
                {[1, 2, 3, 4].map((bar) => {
                  const active = bar <= usageBars;
                  const barColor =
                    bar <= 1
                      ? 'bg-[#22c55e]'
                      : bar === 2
                      ? 'bg-[#84cc16]'
                      : bar === 3
                      ? 'bg-[#f59e0b]'
                      : 'bg-[#ef4444]';
                  return (
                    <span
                      key={bar}
                      className={`h-4 w-3 sm:h-5 sm:w-3.5 border border-black/70 ${
                        active ? barColor : 'bg-white/10'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Golden Bear urgency warning when he appears inside the office! */}
        {locations.goldenActive && !isPowerOut && (
          <div className="pointer-events-none fixed left-1/2 top-4 sm:top-6 z-40 -translate-x-1/2 font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.26em] text-[#fde047] drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] animate-rec-blink">
            IT&apos;S ME · Raise Cameras
          </div>
        )}

        {/* West Hall Sprint warning */}
        {locations.watcherSprinting && !locations.goldenActive && !isPowerOut && (
          <div className="pointer-events-none fixed left-1/2 top-4 sm:top-6 z-40 -translate-x-1/2 font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#ff4a4a] drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)] animate-rec-blink">
            Footsteps — West Hall
          </div>
        )}

        {/* Wide Bottom CRT Camera Toggle Bar */}
        {!isPowerOut && (
          <button
            type="button"
            onClick={toggleCam}
            className="fixed bottom-2.5 sm:bottom-4 left-1/2 z-40 flex h-11 w-[min(420px,52vw)] -translate-x-1/2 items-center justify-center rounded border-2 border-white/60 bg-white/15 font-mono text-xs font-bold uppercase tracking-[0.24em] sm:tracking-[0.28em] text-white backdrop-blur-sm transition-all hover:bg-white/28 hover:border-white cursor-pointer"
          >
            {camOpen ? '▼  Close Cameras' : '▲  Open Cameras'}
          </button>
        )}
      </div>
    );
  }

  return (
    <>
      {screenView}
      <MobileLandscapeGuard onBlockedChange={setPortraitPaused} />
    </>
  );
}

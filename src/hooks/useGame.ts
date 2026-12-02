import { useCallback, useEffect, useRef, useState } from 'react';
import { INITIAL_LIVES_PER_LEVEL } from '../game/config/levelConfig';
import { GalaxyGameController } from '../game/gameController';
import { audioSystem } from '../game/systems/AudioSystem';
import { GameEndSummary, HudState, LevelSummary, ScreenState } from '../game/types';

const INITIAL_HUD: HudState = {
  level: 1,
  levelName: 'FIRST CONTACT',
  score: 0,
  lives: INITIAL_LIVES_PER_LEVEL,
  maxLives: INITIAL_LIVES_PER_LEVEL,
  enemiesDestroyed: 0,
  targetEnemies: 10,
  isBossLevel: false,
  bossName: '',
  bossHp: 0,
  bossMaxHp: 1,
  activePowerUp: null,
  powerUpRemainingMs: 0,
  hasShield: false,
};

export function useGame() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<GalaxyGameController | null>(null);

  const [screen, setScreen] = useState<ScreenState>('menu');
  const [hud, setHud] = useState<HudState>(INITIAL_HUD);
  const [levelSummary, setLevelSummary] = useState<LevelSummary | null>(null);
  const [endSummary, setEndSummary] = useState<GameEndSummary | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  const screenRef = useRef<ScreenState>(screen);
  screenRef.current = screen;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const controller = new GalaxyGameController();
    controllerRef.current = controller;

    controller.mount(container, {
      onScreenChange: (next) => setScreen(next),
      onHudUpdate: (nextHud) => setHud(nextHud),
      onLevelComplete: (summary) => {
        setLevelSummary(summary);
        setScreen('levelComplete');
      },
      onGameOver: (summary) => {
        setEndSummary(summary);
        setScreen('gameOver');
      },
      onVictory: (summary) => {
        setEndSummary(summary);
        setScreen('victory');
      },
    });

    return () => {
      controller.unmount();
      controllerRef.current = null;
    };
  }, []);

  const startGame = useCallback(() => {
    setLevelSummary(null);
    setEndSummary(null);
    controllerRef.current?.startNewGame();
  }, []);

  const continueLevel = useCallback(() => {
    setLevelSummary(null);
    controllerRef.current?.continueNextLevel();
  }, []);

  const pauseGame = useCallback(() => {
    controllerRef.current?.pauseGame();
  }, []);

  const resumeGame = useCallback(() => {
    controllerRef.current?.resumeGame();
  }, []);

  const returnToMenu = useCallback(() => {
    setLevelSummary(null);
    setEndSummary(null);
    controllerRef.current?.returnToMainMenu();
  }, []);

  const toggleSound = useCallback(() => {
    const nextMuted = audioSystem.toggleMute();
    setIsMuted(nextMuted);
  }, []);

  const setTouchJoystick = useCallback((moveX: number, moveY: number) => {
    controllerRef.current?.setTouchInput({ moveX, moveY });
  }, []);

  const setTouchFiring = useCallback((firing: boolean) => {
    audioSystem.unlock();
    controllerRef.current?.setTouchInput({ firing });
  }, []);

  // Global keyboard shortcuts: ESC (pause/resume), Enter (start/continue/restart)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;

      if (e.key === 'Escape') {
        if (screenRef.current === 'playing') {
          e.preventDefault();
          pauseGame();
        } else if (screenRef.current === 'paused') {
          e.preventDefault();
          resumeGame();
        }
      } else if (e.key === 'Enter') {
        if (screenRef.current === 'menu') {
          e.preventDefault();
          startGame();
        } else if (screenRef.current === 'levelComplete') {
          e.preventDefault();
          continueLevel();
        } else if (screenRef.current === 'gameOver' || screenRef.current === 'victory') {
          e.preventDefault();
          startGame();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [continueLevel, pauseGame, resumeGame, startGame]);

  return {
    containerRef,
    screen,
    hud,
    levelSummary,
    endSummary,
    isMuted,
    startGame,
    continueLevel,
    pauseGame,
    resumeGame,
    returnToMenu,
    toggleSound,
    setTouchJoystick,
    setTouchFiring,
  };
}

export type ScreenState =
  | 'menu'
  | 'playing'
  | 'paused'
  | 'levelComplete'
  | 'gameOver'
  | 'victory';

export type EnemyKind = 'scout' | 'viper' | 'cruiser';

export type EnemyPattern = 'straight' | 'sine' | 'swoop' | 'zig';

export type PowerUpKind = 'spread' | 'rapid' | 'shield';

export interface HudState {
  level: number;
  levelName: string;
  score: number;
  lives: number;
  maxLives: number;
  enemiesDestroyed: number;
  targetEnemies: number;
  isBossLevel: boolean;
  bossName: string;
  bossHp: number;
  bossMaxHp: number;
  activePowerUp: PowerUpKind | null;
  powerUpRemainingMs: number;
  hasShield: boolean;
}

export interface LevelSummary {
  level: number;
  levelName: string;
  enemiesDestroyed: number;
  levelScore: number;
  totalScore: number;
}

export interface GameEndSummary {
  finalScore: number;
  levelReached: number;
  levelName: string;
  enemiesDestroyed: number;
}

export interface GameBridgeCallbacks {
  onScreenChange: (screen: ScreenState) => void;
  onHudUpdate: (hud: HudState) => void;
  onLevelComplete: (summary: LevelSummary) => void;
  onGameOver: (summary: GameEndSummary) => void;
  onVictory: (summary: GameEndSummary) => void;
  onSoundChange?: (muted: boolean) => void;
}

import { EnemyKind, EnemyPattern } from '../types';

export interface EnemySpawnWeight {
  kind: EnemyKind;
  weight: number;
}

export interface LevelDefinition {
  level: number;
  name: string;
  subtitle: string;
  targetEnemies: number;
  isBossLevel: boolean;
  spawnIntervalMs: number;
  maxConcurrentEnemies: number;
  enemySpeedMultiplier: number;
  enemyFireRateMultiplier: number;
  enemyProjectileSpeed: number;
  enemyTypes: EnemySpawnWeight[];
  patterns: EnemyPattern[];
  asteroidsEnabled: boolean;
  asteroidIntervalMs: number;
  asteroidSpeedMin: number;
  asteroidSpeedMax: number;
  powerUpDropChance: number;
  bossConfig?: {
    name: string;
    hp: number;
    speed: number;
    fireIntervalMs: number;
    projectileSpeed: number;
  };
}

export const INITIAL_LIVES_PER_LEVEL = 3;

export const LEVELS: LevelDefinition[] = [
  {
    level: 1,
    name: 'FIRST CONTACT',
    subtitle: 'Eliminate the vanguard scout squadron',
    targetEnemies: 10,
    isBossLevel: false,
    spawnIntervalMs: 1350,
    maxConcurrentEnemies: 4,
    enemySpeedMultiplier: 1.0,
    enemyFireRateMultiplier: 1.0,
    enemyProjectileSpeed: 230,
    enemyTypes: [{ kind: 'scout', weight: 1 }],
    patterns: ['straight', 'sine'],
    asteroidsEnabled: false,
    asteroidIntervalMs: 0,
    asteroidSpeedMin: 0,
    asteroidSpeedMax: 0,
    powerUpDropChance: 0.2,
  },
  {
    level: 2,
    name: 'ASTEROID STORM',
    subtitle: 'Navigate drifting asteroids and interceptor patrols',
    targetEnemies: 15,
    isBossLevel: false,
    spawnIntervalMs: 1180,
    maxConcurrentEnemies: 5,
    enemySpeedMultiplier: 1.2,
    enemyFireRateMultiplier: 1.15,
    enemyProjectileSpeed: 265,
    enemyTypes: [
      { kind: 'scout', weight: 0.68 },
      { kind: 'viper', weight: 0.32 },
    ],
    patterns: ['straight', 'sine', 'zig'],
    asteroidsEnabled: true,
    asteroidIntervalMs: 1850,
    asteroidSpeedMin: 120,
    asteroidSpeedMax: 210,
    powerUpDropChance: 0.22,
  },
  {
    level: 3,
    name: 'ALIEN INVASION',
    subtitle: 'Counter multi-vector alien attack formations',
    targetEnemies: 20,
    isBossLevel: false,
    spawnIntervalMs: 1020,
    maxConcurrentEnemies: 6,
    enemySpeedMultiplier: 1.38,
    enemyFireRateMultiplier: 1.35,
    enemyProjectileSpeed: 300,
    enemyTypes: [
      { kind: 'scout', weight: 0.4 },
      { kind: 'viper', weight: 0.45 },
      { kind: 'cruiser', weight: 0.15 },
    ],
    patterns: ['straight', 'sine', 'swoop', 'zig'],
    asteroidsEnabled: true,
    asteroidIntervalMs: 2400,
    asteroidSpeedMin: 140,
    asteroidSpeedMax: 230,
    powerUpDropChance: 0.24,
  },
  {
    level: 4,
    name: 'COSMIC WARFARE',
    subtitle: 'Survive heavy assault fleets and plasma barrages',
    targetEnemies: 25,
    isBossLevel: false,
    spawnIntervalMs: 880,
    maxConcurrentEnemies: 7,
    enemySpeedMultiplier: 1.56,
    enemyFireRateMultiplier: 1.6,
    enemyProjectileSpeed: 340,
    enemyTypes: [
      { kind: 'scout', weight: 0.22 },
      { kind: 'viper', weight: 0.48 },
      { kind: 'cruiser', weight: 0.3 },
    ],
    patterns: ['sine', 'swoop', 'zig'],
    asteroidsEnabled: true,
    asteroidIntervalMs: 2200,
    asteroidSpeedMin: 165,
    asteroidSpeedMax: 260,
    powerUpDropChance: 0.26,
  },
  {
    level: 5,
    name: 'FINAL GALAXY BATTLE',
    subtitle: 'Destroy the Omega Void Leviathan to liberate the sector',
    targetEnemies: 1,
    isBossLevel: true,
    spawnIntervalMs: 0,
    maxConcurrentEnemies: 1,
    enemySpeedMultiplier: 1.0,
    enemyFireRateMultiplier: 1.0,
    enemyProjectileSpeed: 330,
    enemyTypes: [],
    patterns: ['sine'],
    asteroidsEnabled: false,
    asteroidIntervalMs: 0,
    asteroidSpeedMin: 0,
    asteroidSpeedMax: 0,
    powerUpDropChance: 0.35,
    bossConfig: {
      name: 'OMEGA VOID LEVIATHAN',
      hp: 120,
      speed: 145,
      fireIntervalMs: 1150,
      projectileSpeed: 320,
    },
  },
];

export function getLevelConfig(levelNumber: number): LevelDefinition {
  const index = Math.max(0, Math.min(LEVELS.length - 1, levelNumber - 1));
  return LEVELS[index];
}

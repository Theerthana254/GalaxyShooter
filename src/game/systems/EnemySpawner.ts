import Phaser from 'phaser';
import { LevelDefinition } from '../config/levelConfig';
import { Asteroid } from '../entities/Asteroid';
import { Enemy } from '../entities/Enemy';
import { EnemyKind, EnemyPattern } from '../types';

export class EnemySpawner {
  private nextEnemyAt = 0;
  private nextAsteroidAt = 0;

  public resetForLevel(now: number, levelConfig: LevelDefinition): void {
    this.nextEnemyAt = now + 500;
    this.nextAsteroidAt = now + (levelConfig.asteroidsEnabled ? 1100 : 9999999);
  }

  public update(
    now: number,
    arenaWidth: number,
    levelConfig: LevelDefinition,
    enemiesGroup: Phaser.Physics.Arcade.Group,
    asteroidsGroup: Phaser.Physics.Arcade.Group,
    enemiesDestroyed: number
  ): void {
    if (levelConfig.isBossLevel) return;

    const activeEnemies = enemiesGroup.countActive(true);
    const remainingToDestroy = levelConfig.targetEnemies - enemiesDestroyed - activeEnemies;

    if (
      remainingToDestroy > 0 &&
      activeEnemies < levelConfig.maxConcurrentEnemies &&
      now >= this.nextEnemyAt
    ) {
      this.nextEnemyAt = now + levelConfig.spawnIntervalMs * Phaser.Math.FloatBetween(0.82, 1.15);
      const enemy = enemiesGroup.get() as Enemy | null;
      if (enemy) {
        const margin = 48;
        const spawnX = Phaser.Math.Between(margin, Math.max(margin + 10, arenaWidth - margin));
        const kind = this.pickEnemyKind(levelConfig);
        const pattern = this.pickPattern(levelConfig);
        enemy.spawn(
          spawnX,
          -44,
          kind,
          pattern,
          levelConfig.enemySpeedMultiplier,
          levelConfig.enemyFireRateMultiplier,
          levelConfig.enemyProjectileSpeed,
          now
        );
      }
    }

    if (levelConfig.asteroidsEnabled && now >= this.nextAsteroidAt) {
      this.nextAsteroidAt =
        now + levelConfig.asteroidIntervalMs * Phaser.Math.FloatBetween(0.8, 1.25);
      const asteroid = asteroidsGroup.get() as Asteroid | null;
      if (asteroid) {
        const margin = 42;
        const spawnX = Phaser.Math.Between(margin, Math.max(margin + 10, arenaWidth - margin));
        const speed = Phaser.Math.Between(
          levelConfig.asteroidSpeedMin,
          levelConfig.asteroidSpeedMax
        );
        asteroid.spawn(spawnX, -50, speed);
      }
    }
  }

  private pickEnemyKind(levelConfig: LevelDefinition): EnemyKind {
    const roll = Math.random();
    let acc = 0;
    for (const entry of levelConfig.enemyTypes) {
      acc += entry.weight;
      if (roll <= acc) return entry.kind;
    }
    return levelConfig.enemyTypes[0]?.kind ?? 'scout';
  }

  private pickPattern(levelConfig: LevelDefinition): EnemyPattern {
    const list = levelConfig.patterns;
    return list[Math.floor(Math.random() * list.length)] ?? 'straight';
  }
}

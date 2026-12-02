import Phaser from 'phaser';
import { Asteroid } from '../entities/Asteroid';
import { Boss } from '../entities/Boss';
import { Bullet } from '../entities/Bullet';
import { Enemy } from '../entities/Enemy';
import { Player } from '../entities/Player';
import { PowerUp } from '../entities/PowerUp';

export interface CollisionHandlers {
  onPlayerBulletHitEnemy: (bullet: Bullet, enemy: Enemy) => void;
  onPlayerBulletHitAsteroid: (bullet: Bullet, asteroid: Asteroid) => void;
  onPlayerBulletHitBoss: (bullet: Bullet, boss: Boss) => void;
  onEnemyBulletHitPlayer: (player: Player, bullet: Bullet) => void;
  onEnemyCollidePlayer: (player: Player, enemy: Enemy) => void;
  onAsteroidCollidePlayer: (player: Player, asteroid: Asteroid) => void;
  onBossCollidePlayer: (player: Player, boss: Boss) => void;
  onPlayerCollectPowerUp: (player: Player, powerUp: PowerUp) => void;
}

export class CollisionSystem {
  public static register(
    scene: Phaser.Scene,
    player: Player,
    boss: Boss,
    playerBullets: Phaser.Physics.Arcade.Group,
    enemyBullets: Phaser.Physics.Arcade.Group,
    enemies: Phaser.Physics.Arcade.Group,
    asteroids: Phaser.Physics.Arcade.Group,
    powerUps: Phaser.Physics.Arcade.Group,
    handlers: CollisionHandlers
  ): void {
    const physics = scene.physics;

    physics.add.overlap(playerBullets, enemies, (b, e) => {
      const bullet = b as Bullet;
      const enemy = e as Enemy;
      if (!bullet.active || !enemy.active) return;
      handlers.onPlayerBulletHitEnemy(bullet, enemy);
    });

    physics.add.overlap(playerBullets, asteroids, (b, a) => {
      const bullet = b as Bullet;
      const asteroid = a as Asteroid;
      if (!bullet.active || !asteroid.active) return;
      handlers.onPlayerBulletHitAsteroid(bullet, asteroid);
    });

    physics.add.overlap(playerBullets, boss, (obj1, obj2) => {
      const bullet = (obj1 instanceof Bullet ? obj1 : obj2) as Bullet;
      const targetBoss = (obj1 instanceof Boss ? obj1 : obj2) as Boss;
      if (!bullet.active || !targetBoss.active) return;
      handlers.onPlayerBulletHitBoss(bullet, targetBoss);
    });

    physics.add.overlap(player, enemyBullets, (p, b) => {
      const pl = p as Player;
      const bullet = b as Bullet;
      if (!pl.active || !bullet.active) return;
      handlers.onEnemyBulletHitPlayer(pl, bullet);
    });

    physics.add.overlap(player, enemies, (p, e) => {
      const pl = p as Player;
      const enemy = e as Enemy;
      if (!pl.active || !enemy.active) return;
      handlers.onEnemyCollidePlayer(pl, enemy);
    });

    physics.add.overlap(player, asteroids, (p, a) => {
      const pl = p as Player;
      const asteroid = a as Asteroid;
      if (!pl.active || !asteroid.active) return;
      handlers.onAsteroidCollidePlayer(pl, asteroid);
    });

    physics.add.overlap(player, boss, (obj1, obj2) => {
      const pl = (obj1 instanceof Player ? obj1 : obj2) as Player;
      const targetBoss = (obj1 instanceof Boss ? obj1 : obj2) as Boss;
      if (!pl.active || !targetBoss.active) return;
      handlers.onBossCollidePlayer(pl, targetBoss);
    });

    physics.add.overlap(player, powerUps, (p, pu) => {
      const pl = p as Player;
      const powerUp = pu as PowerUp;
      if (!pl.active || !powerUp.active) return;
      handlers.onPlayerCollectPowerUp(pl, powerUp);
    });
  }
}

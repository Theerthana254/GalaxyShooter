import Phaser from 'phaser';
import { EnemyKind, EnemyPattern } from '../types';

interface EnemyStats {
  hp: number;
  baseSpeed: number;
  score: number;
  texture: string;
  hitboxRadius: number;
  fireBaseMs: number;
  burstCount: number;
}

const ENEMY_STATS: Record<EnemyKind, EnemyStats> = {
  scout: {
    hp: 1,
    baseSpeed: 108,
    score: 100,
    texture: 'enemy-scout',
    hitboxRadius: 21,
    fireBaseMs: 2200,
    burstCount: 1,
  },
  viper: {
    hp: 2,
    baseSpeed: 132,
    score: 180,
    texture: 'enemy-viper',
    hitboxRadius: 26,
    fireBaseMs: 1750,
    burstCount: 2,
  },
  cruiser: {
    hp: 4,
    baseSpeed: 76,
    score: 320,
    texture: 'enemy-cruiser',
    hitboxRadius: 34,
    fireBaseMs: 1650,
    burstCount: 3,
  },
};

export class Enemy extends Phaser.Physics.Arcade.Image {
  public kind: EnemyKind = 'scout';
  public pattern: EnemyPattern = 'straight';
  public hp = 1;
  public maxHp = 1;
  public scoreValue = 100;

  private age = 0;
  private speedY = 100;
  private zigDir = 1;
  private zigTimer = 0;
  private nextFireAt = 0;
  private fireIntervalMs = 2000;
  private projectileSpeed = 240;
  private hitFlashUntil = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'enemy-scout');
    this.setDepth(7);
  }

  public spawn(
    x: number,
    y: number,
    kind: EnemyKind,
    pattern: EnemyPattern,
    speedMult: number,
    fireRateMult: number,
    projectileSpeed: number,
    now: number
  ): void {
    const stats = ENEMY_STATS[kind];
    this.kind = kind;
    this.pattern = pattern;
    this.hp = stats.hp;
    this.maxHp = stats.hp;
    this.scoreValue = stats.score;
    this.speedY = stats.baseSpeed * speedMult;
    this.fireIntervalMs = Math.max(700, stats.fireBaseMs / fireRateMult);
    this.projectileSpeed = projectileSpeed;

    this.age = 0;
    this.zigDir = Math.random() < 0.5 ? -1 : 1;
    this.zigTimer = 0;
    this.hitFlashUntil = 0;
    this.nextFireAt = now + Phaser.Math.Between(450, Math.round(this.fireIntervalMs));

    this.setTexture(stats.texture);
    this.setScale(1);
    this.clearTint();
    this.enableBody(true, x, y, true, true);
    this.setRotation(0);

    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      const r = stats.hitboxRadius;
      body.setCircle(r, this.width * 0.5 - r, this.height * 0.5 - r);
    }
  }

  public takeDamage(amount: number, now: number): boolean {
    this.hp -= amount;
    this.hitFlashUntil = now + 75;
    this.setTintFill(0xffffff);
    return this.hp <= 0;
  }

  public updateEnemy(
    dt: number,
    now: number,
    arenaWidth: number,
    arenaHeight: number,
    playerX: number,
    playerY: number,
    fireCallback: (x: number, y: number, vx: number, vy: number) => void
  ): void {
    if (!this.active) return;

    this.age += dt;
    if (this.hitFlashUntil > 0 && now >= this.hitFlashUntil) {
      this.hitFlashUntil = 0;
      this.clearTint();
    }

    // Movement pattern
    const margin = 40;
    let vx = 0;
    let vy = this.speedY;

    if (this.pattern === 'sine') {
      vx = Math.cos(this.age * 2.8) * 115;
    } else if (this.pattern === 'zig') {
      this.zigTimer += dt;
      if (this.zigTimer > 1.1) {
        this.zigTimer = 0;
        this.zigDir *= -1;
      }
      vx = this.zigDir * 125;
      if (this.x <= margin) this.zigDir = 1;
      else if (this.x >= arenaWidth - margin) this.zigDir = -1;
    } else if (this.pattern === 'swoop') {
      const targetBias = Phaser.Math.Clamp((playerX - this.x) * 0.65, -135, 135);
      vx = targetBias;
      vy = this.speedY * 1.1;
    }

    this.setVelocity(vx, vy);
    // Keep within horizontal screen bounds cleanly
    if (this.x < margin && vx < 0) this.x = margin;
    if (this.x > arenaWidth - margin && vx > 0) this.x = arenaWidth - margin;

    // Slight bank rotation matching horizontal velocity
    this.setRotation(Phaser.Math.Clamp(-vx * 0.0014, -0.22, 0.22));

    // Shooting logic while on-screen above bottom edge
    if (this.y > 24 && this.y < arenaHeight * 0.72 && now >= this.nextFireAt) {
      this.nextFireAt = now + this.fireIntervalMs * Phaser.Math.FloatBetween(0.85, 1.15);
      this.firePattern(playerX, playerY, fireCallback);
    }

    // Recycle if moved past bottom without getting killed
    if (this.y > arenaHeight + 70) {
      this.deactivate();
    }
  }

  private firePattern(
    playerX: number,
    playerY: number,
    fireCallback: (x: number, y: number, vx: number, vy: number) => void
  ): void {
    const muzzleY = this.y + 24;

    if (this.kind === 'scout') {
      fireCallback(this.x, muzzleY, 0, this.projectileSpeed);
      return;
    }

    if (this.kind === 'viper') {
      const dx = playerX - this.x;
      const dy = Math.max(80, playerY - muzzleY);
      const len = Math.hypot(dx, dy) || 1;
      const vx = (dx / len) * this.projectileSpeed;
      const vy = (dy / len) * this.projectileSpeed;
      fireCallback(this.x - 16, muzzleY, vx, vy);
      fireCallback(this.x + 16, muzzleY, vx, vy);
      return;
    }

    // Cruiser fires a 3-way spread downward
    const angles = [-0.26, 0, 0.26];
    for (const offset of angles) {
      const angle = Math.PI / 2 + offset;
      fireCallback(
        this.x,
        muzzleY + 8,
        Math.cos(angle) * this.projectileSpeed,
        Math.sin(angle) * this.projectileSpeed
      );
    }
  }

  public deactivate(): void {
    this.clearTint();
    this.disableBody(true, true);
    this.setVelocity(0, 0);
  }
}

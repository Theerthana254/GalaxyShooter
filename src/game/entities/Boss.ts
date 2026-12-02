import Phaser from 'phaser';
import { LevelDefinition } from '../config/levelConfig';

export class Boss extends Phaser.Physics.Arcade.Image {
  public hp = 120;
  public maxHp = 120;
  public bossName = 'OMEGA VOID LEVIATHAN';
  public isEntering = false;
  public isDying = false;

  private speed = 145;
  private fireIntervalMs = 1150;
  private projectileSpeed = 320;
  private age = 0;
  private nextFireAt = 0;
  private patternIndex = 0;
  private hitFlashUntil = 0;
  private sweepAngle = -0.6;
  private sweepDir = 1;
  private sweepShotsLeft = 0;
  private nextSweepShotAt = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'boss-leviathan');
    this.setDepth(9);
  }

  public spawnFromConfig(
    levelConfig: LevelDefinition,
    arenaWidth: number,
    onEntranceComplete: () => void
  ): void {
    const cfg = levelConfig.bossConfig;
    if (!cfg) return;

    this.hp = cfg.hp;
    this.maxHp = cfg.hp;
    this.bossName = cfg.name;
    this.speed = cfg.speed;
    this.fireIntervalMs = cfg.fireIntervalMs;
    this.projectileSpeed = cfg.projectileSpeed;
    this.age = 0;
    this.patternIndex = 0;
    this.hitFlashUntil = 0;
    this.sweepShotsLeft = 0;
    this.isDying = false;
    this.isEntering = true;

    const startX = arenaWidth * 0.5;
    this.setTexture('boss-leviathan');
    this.setScale(1);
    this.clearTint();
    this.enableBody(true, startX, -130, true, true);
    this.setVelocity(0, 0);

    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      body.setSize(196, 128);
      body.setOffset(32, 34);
    }

    this.scene.tweens.add({
      targets: this,
      y: 128,
      duration: 1850,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.isEntering = false;
        this.nextFireAt = this.scene.time.now + 550;
        onEntranceComplete();
      },
    });
  }

  public takeDamage(amount: number, now: number): boolean {
    if (this.isEntering || this.isDying || !this.active) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.hitFlashUntil = now + 55;
    this.setTintFill(0xf5d0fe);
    return this.hp <= 0;
  }

  public updateBoss(
    dt: number,
    now: number,
    arenaWidth: number,
    playerX: number,
    playerY: number,
    fireCallback: (x: number, y: number, vx: number, vy: number, isHeavy?: boolean) => void
  ): void {
    if (!this.active || this.isDying) return;

    this.age += dt;
    if (this.hitFlashUntil > 0 && now >= this.hitFlashUntil) {
      this.hitFlashUntil = 0;
      if (this.hp <= this.maxHp * 0.5) {
        this.setTint(0xfda4af);
      } else {
        this.clearTint();
      }
    }

    if (this.isEntering) return;

    const enraged = this.hp <= this.maxHp * 0.5;
    const speedMult = enraged ? 1.38 : 1.0;

    // Smooth weaving patrol across upper arena
    const halfSpan = Math.max(60, arenaWidth * 0.5 - 125);
    const targetX = arenaWidth * 0.5 + Math.sin(this.age * (this.speed / 120) * speedMult) * halfSpan;
    const targetY = 122 + Math.sin(this.age * 2.1) * 18;
    this.x = Phaser.Math.Linear(this.x, targetX, Math.min(1, dt * 4.5));
    this.y = Phaser.Math.Linear(this.y, targetY, Math.min(1, dt * 3.5));

    // Active sweeping barrage continuation
    if (this.sweepShotsLeft > 0 && now >= this.nextSweepShotAt) {
      this.sweepShotsLeft--;
      this.nextSweepShotAt = now + (enraged ? 85 : 115);
      const angle = Math.PI / 2 + this.sweepAngle;
      const spd = this.projectileSpeed * (enraged ? 1.15 : 1.0);
      fireCallback(this.x, this.y + 62, Math.cos(angle) * spd, Math.sin(angle) * spd, false);
      this.sweepAngle += this.sweepDir * 0.16;
    }

    if (now >= this.nextFireAt) {
      const interval = enraged ? this.fireIntervalMs * 0.72 : this.fireIntervalMs;
      this.nextFireAt = now + interval;
      this.executeAttackPattern(enraged, playerX, playerY, fireCallback);
    }
  }

  private executeAttackPattern(
    enraged: boolean,
    playerX: number,
    playerY: number,
    fireCallback: (x: number, y: number, vx: number, vy: number, isHeavy?: boolean) => void
  ): void {
    const pattern = this.patternIndex % 3;
    this.patternIndex++;

    if (pattern === 0) {
      // Twin wing cannons aimed burst toward player
      const spd = this.projectileSpeed * (enraged ? 1.18 : 1.04);
      for (const side of [-68, 68]) {
        const ox = this.x + side;
        const oy = this.y + 42;
        const baseAngle = Math.atan2(playerY - oy, playerX - ox);
        const offsets = enraged ? [-0.14, 0, 0.14] : [-0.08, 0.08];
        for (const off of offsets) {
          const a = baseAngle + off;
          fireCallback(ox, oy, Math.cos(a) * spd, Math.sin(a) * spd, true);
        }
      }
    } else if (pattern === 1) {
      // Radial Singularity Fan from center core
      const count = enraged ? 9 : 6;
      const spread = 1.45;
      const spd = this.projectileSpeed * 0.92;
      for (let i = 0; i < count; i++) {
        const t = i / (count - 1);
        const a = Math.PI / 2 - spread * 0.5 + t * spread;
        fireCallback(this.x, this.y + 48, Math.cos(a) * spd, Math.sin(a) * spd, i % 2 === 0);
      }
    } else {
      // Sweeping arc barrage
      this.sweepDir = this.sweepDir * -1;
      this.sweepAngle = -this.sweepDir * 0.65;
      this.sweepShotsLeft = enraged ? 9 : 7;
      this.nextSweepShotAt = this.scene.time.now;
    }
  }

  public deactivate(): void {
    this.clearTint();
    this.disableBody(true, true);
    this.setVelocity(0, 0);
  }
}

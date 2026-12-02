import Phaser from 'phaser';
import { PowerUpKind } from '../types';

export interface PlayerInputState {
  moveX: number;
  moveY: number;
  firing: boolean;
  pointerActive: boolean;
  pointerX: number;
  pointerY: number;
}

export class Player extends Phaser.Physics.Arcade.Image {
  public speed = 390;
  public hasShield = false;
  public activePowerUp: PowerUpKind | null = null;
  public powerUpExpiresAt = 0;
  public invulnerableUntil = 0;

  private shieldSprite: Phaser.GameObjects.Image;
  private lastFireAt = 0;
  private baseFireCooldownMs = 190;
  private rapidFireCooldownMs = 100;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'player-ship');
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(10);
    this.setScale(0.76);
    this.setCollideWorldBounds(true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setCircle(22, this.width * 0.5 - 22, this.height * 0.5 - 22);

    this.shieldSprite = scene.add.image(x, y, 'player-shield');
    this.shieldSprite.setDepth(11);
    this.shieldSprite.setScale(0.84);
    this.shieldSprite.setBlendMode(Phaser.BlendModes.ADD);
    this.shieldSprite.setVisible(false);
  }

  public resetForLevel(x: number, y: number): void {
    this.enableBody(true, x, y, true, true);
    this.setVelocity(0, 0);
    this.setRotation(0);
    this.setAlpha(1);
    this.clearTint();
    this.invulnerableUntil = 0;
    this.lastFireAt = 0;
    this.syncShieldVisual();
  }

  public resetFull(): void {
    this.hasShield = false;
    this.activePowerUp = null;
    this.powerUpExpiresAt = 0;
    this.invulnerableUntil = 0;
    this.syncShieldVisual();
  }

  public grantPowerUp(kind: PowerUpKind, now: number): void {
    if (kind === 'shield') {
      this.hasShield = true;
      this.syncShieldVisual();
      return;
    }
    this.activePowerUp = kind;
    this.powerUpExpiresAt = now + 10000;
  }

  public getPowerUpRemainingMs(now: number): number {
    if (!this.activePowerUp) return 0;
    return Math.max(0, this.powerUpExpiresAt - now);
  }

  public tryAbsorbOrDamage(now: number): 'ignored' | 'shielded' | 'damaged' {
    if (now < this.invulnerableUntil) return 'ignored';

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnerableUntil = now + 900;
      this.syncShieldVisual();
      return 'shielded';
    }

    this.invulnerableUntil = now + 1600;
    return 'damaged';
  }

  private syncShieldVisual(): void {
    this.shieldSprite.setVisible(this.hasShield && this.visible);
  }

  public updatePlayer(
    dt: number,
    now: number,
    input: PlayerInputState,
    arenaWidth: number,
    arenaHeight: number,
    emitThruster: (x: number, y: number) => void,
    fireBullet: (x: number, y: number, vx: number, vy: number) => void
  ): boolean {
    if (!this.active) return false;

    let powerUpExpired = false;
    if (this.activePowerUp && now >= this.powerUpExpiresAt) {
      this.activePowerUp = null;
      this.powerUpExpiresAt = 0;
      powerUpExpired = true;
    }

    // Movement: keyboard/joystick vector takes priority over pointer follow
    let vx = 0;
    let vy = 0;

    if (Math.abs(input.moveX) > 0.05 || Math.abs(input.moveY) > 0.05) {
      const mag = Math.hypot(input.moveX, input.moveY);
      const normX = mag > 1 ? input.moveX / mag : input.moveX;
      const normY = mag > 1 ? input.moveY / mag : input.moveY;
      vx = normX * this.speed;
      vy = normY * this.speed;
    } else if (input.pointerActive) {
      const dx = input.pointerX - this.x;
      const dy = input.pointerY - this.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const followSpeed = Math.min(this.speed * 1.15, dist * 10);
        vx = (dx / dist) * followSpeed;
        vy = (dy / dist) * followSpeed;
      }
    }

    this.setVelocity(vx, vy);

    // Clamp cleanly inside safe bounds
    const padX = 28;
    const padTop = 64;
    const padBottom = 34;
    this.x = Phaser.Math.Clamp(this.x, padX, arenaWidth - padX);
    this.y = Phaser.Math.Clamp(this.y, padTop, arenaHeight - padBottom);

    // Subtle banking animation
    const targetRot = Phaser.Math.Clamp(vx * 0.0005, -0.22, 0.22);
    this.rotation = Phaser.Math.Linear(this.rotation, targetRot, Math.min(1, dt * 14));

    // Shield & invulnerability flicker
    this.shieldSprite.setPosition(this.x, this.y);
    this.shieldSprite.rotation += dt * 1.4;
    this.shieldSprite.setVisible(this.hasShield && this.visible);

    if (now < this.invulnerableUntil) {
      this.alpha = Math.floor(now / 70) % 2 === 0 ? 0.38 : 0.95;
    } else {
      this.alpha = 1;
    }

    // Thruster exhaust
    emitThruster(this.x, this.y + 30);

    // Firing
    const cooldown =
      this.activePowerUp === 'rapid' ? this.rapidFireCooldownMs : this.baseFireCooldownMs;
    if (input.firing && now - this.lastFireAt >= cooldown) {
      this.lastFireAt = now;
      this.shoot(fireBullet);
    }

    return powerUpExpired;
  }

  private shoot(fireBullet: (x: number, y: number, vx: number, vy: number) => void): void {
    const bulletSpeed = -690;
    const noseY = this.y - 26;

    if (this.activePowerUp === 'spread') {
      fireBullet(this.x, noseY - 4, 0, bulletSpeed);
      fireBullet(this.x - 16, noseY + 4, -150, bulletSpeed * 0.96);
      fireBullet(this.x + 16, noseY + 4, 150, bulletSpeed * 0.96);
    } else if (this.activePowerUp === 'rapid') {
      fireBullet(this.x - 14, noseY + 6, 0, bulletSpeed * 1.06);
      fireBullet(this.x + 14, noseY + 6, 0, bulletSpeed * 1.06);
    } else {
      fireBullet(this.x - 14, noseY + 6, 0, bulletSpeed);
      fireBullet(this.x + 14, noseY + 6, 0, bulletSpeed);
    }
  }

  public destroy(fromScene?: boolean): void {
    this.shieldSprite.destroy();
    super.destroy(fromScene);
  }
}

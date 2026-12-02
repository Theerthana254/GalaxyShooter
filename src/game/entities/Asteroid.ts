import Phaser from 'phaser';

export class Asteroid extends Phaser.Physics.Arcade.Image {
  public hp = 2;
  public scoreValue = 40;
  private rotSpeed = 1.2;
  private vx = 0;
  private vy = 160;
  private hitFlashUntil = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'asteroid-0');
    this.setDepth(6);
  }

  public spawn(x: number, y: number, speed: number): void {
    const variant = Phaser.Math.Between(0, 2);
    const scale = Phaser.Math.FloatBetween(0.68, 1.12);
    this.setTexture(`asteroid-${variant}`);
    this.setScale(scale);
    this.enableBody(true, x, y, true, true);
    this.clearTint();
    this.hitFlashUntil = 0;

    this.hp = scale > 0.92 ? 3 : 2;
    this.scoreValue = scale > 0.92 ? 60 : 40;
    this.vx = Phaser.Math.FloatBetween(-42, 42);
    this.vy = speed;
    this.rotSpeed = Phaser.Math.FloatBetween(-2.2, 2.2);
    this.setVelocity(this.vx, this.vy);

    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      const radius = 26;
      body.setCircle(radius, this.width * 0.5 - radius, this.height * 0.5 - radius);
    }
  }

  public takeDamage(amount: number, now: number): boolean {
    this.hp -= amount;
    this.hitFlashUntil = now + 70;
    this.setTintFill(0xe2e8f0);
    return this.hp <= 0;
  }

  public updateAsteroid(dt: number, now: number, width: number, height: number): void {
    if (!this.active) return;

    this.rotation += this.rotSpeed * dt;
    if (this.hitFlashUntil > 0 && now >= this.hitFlashUntil) {
      this.hitFlashUntil = 0;
      this.clearTint();
    }

    if (this.x < -70 || this.x > width + 70 || this.y > height + 80) {
      this.deactivate();
    }
  }

  public deactivate(): void {
    this.clearTint();
    this.disableBody(true, true);
    this.setVelocity(0, 0);
  }
}

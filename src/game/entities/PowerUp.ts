import Phaser from 'phaser';
import { PowerUpKind } from '../types';

export class PowerUp extends Phaser.Physics.Arcade.Image {
  public kind: PowerUpKind = 'spread';
  private baseX = 0;
  private age = 0;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'powerup-spread');
    this.setDepth(8);
  }

  public spawn(x: number, y: number, kind: PowerUpKind): void {
    this.kind = kind;
    this.baseX = x;
    this.age = 0;
    this.setTexture(`powerup-${kind}`);
    this.enableBody(true, x, y, true, true);
    this.setVelocity(0, 95);

    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      body.setCircle(17, this.width * 0.5 - 17, this.height * 0.5 - 17);
    }
  }

  public updateItem(dt: number, maxHeight: number): void {
    if (!this.active) return;
    this.age += dt;
    this.x = this.baseX + Math.sin(this.age * 3.4) * 18;
    this.rotation += dt * 1.6;
    if (this.y > maxHeight + 48) {
      this.deactivate();
    }
  }

  public deactivate(): void {
    this.disableBody(true, true);
    this.setVelocity(0, 0);
  }
}

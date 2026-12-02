import Phaser from 'phaser';

export class Bullet extends Phaser.Physics.Arcade.Image {
  public damage = 1;

  constructor(scene: Phaser.Scene, x: number, y: number, texture = 'bullet-player') {
    super(scene, x, y, texture);
    this.setBlendMode(Phaser.BlendModes.ADD);
  }

  public fire(
    x: number,
    y: number,
    vx: number,
    vy: number,
    damage: number,
    textureKey: string,
    radius = 8
  ): void {
    this.damage = damage;
    this.setTexture(textureKey);
    this.enableBody(true, x, y, true, true);
    this.setActive(true);
    this.setVisible(true);
    this.setAlpha(1);
    this.setVelocity(vx, vy);

    if (vx !== 0 || vy !== 0) {
      this.setRotation(Math.atan2(vy, vx) + Math.PI / 2);
    } else {
      this.setRotation(0);
    }

    const body = this.body as Phaser.Physics.Arcade.Body | null;
    if (body) {
      body.setCircle(radius, this.width * 0.5 - radius, this.height * 0.5 - radius);
    }
  }

  public deactivate(): void {
    this.disableBody(true, true);
    this.setVelocity(0, 0);
  }
}

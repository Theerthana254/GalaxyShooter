import Phaser from 'phaser';

interface StarItem {
  sprite: Phaser.GameObjects.Image;
  speed: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
}

interface NebulaItem {
  sprite: Phaser.GameObjects.Image;
  speed: number;
  driftX: number;
}

export class StarfieldBackground {
  private scene: Phaser.Scene;
  private stars: StarItem[] = [];
  private nebulae: NebulaItem[] = [];
  private warpMultiplier = 1;
  private elapsed = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.createLayers();
  }

  private createLayers(): void {
    const { width, height } = this.scene.scale;

    // Subtle deep-space nebula clouds
    const nebulaColors = [0x1d4ed8, 0x6d28d9, 0x0e7490, 0xbe185d];
    for (let i = 0; i < 5; i++) {
      const sprite = this.scene.add
        .image(
          Phaser.Math.Between(0, width),
          Phaser.Math.Between(0, height),
          'nebula-blob'
        )
        .setDepth(-20)
        .setTint(nebulaColors[i % nebulaColors.length])
        .setAlpha(0.16)
        .setScale(Phaser.Math.FloatBetween(1.4, 2.6))
        .setBlendMode(Phaser.BlendModes.ADD);

      this.nebulae.push({
        sprite,
        speed: Phaser.Math.FloatBetween(10, 22),
        driftX: Phaser.Math.FloatBetween(-6, 6),
      });
    }

    // 3 parallax star layers (far, mid, near)
    const layers = [
      { count: 46, speedMin: 24, speedMax: 44, scaleMin: 0.16, scaleMax: 0.3, tint: 0xcbd5e1, alpha: 0.55 },
      { count: 32, speedMin: 60, speedMax: 95, scaleMin: 0.28, scaleMax: 0.48, tint: 0x7dd3fc, alpha: 0.78 },
      { count: 16, speedMin: 120, speedMax: 185, scaleMin: 0.42, scaleMax: 0.68, tint: 0xe0f2fe, alpha: 0.95 },
    ];

    for (const layer of layers) {
      for (let i = 0; i < layer.count; i++) {
        const sprite = this.scene.add
          .image(
            Phaser.Math.Between(0, width),
            Phaser.Math.Between(0, height),
            'star-dot'
          )
          .setDepth(-15)
          .setTint(layer.tint)
          .setScale(Phaser.Math.FloatBetween(layer.scaleMin, layer.scaleMax))
          .setAlpha(layer.alpha);

        this.stars.push({
          sprite,
          speed: Phaser.Math.FloatBetween(layer.speedMin, layer.speedMax),
          baseAlpha: layer.alpha,
          twinkleSpeed: Phaser.Math.FloatBetween(1.5, 4.2),
          twinkleOffset: Phaser.Math.FloatBetween(0, Math.PI * 2),
        });
      }
    }
  }

  public setWarp(multiplier: number): void {
    this.warpMultiplier = multiplier;
  }

  public resize(width: number, height: number): void {
    for (const star of this.stars) {
      if (star.sprite.x > width) star.sprite.x = Phaser.Math.Between(0, width);
      if (star.sprite.y > height) star.sprite.y = Phaser.Math.Between(0, height);
    }
    for (const neb of this.nebulae) {
      if (neb.sprite.x > width + 150) neb.sprite.x = Phaser.Math.Between(0, width);
      if (neb.sprite.y > height + 150) neb.sprite.y = Phaser.Math.Between(0, height);
    }
  }

  public update(deltaMs: number): void {
    const dt = deltaMs * 0.001;
    this.elapsed += dt;
    const { width, height } = this.scene.scale;

    for (let i = 0; i < this.nebulae.length; i++) {
      const neb = this.nebulae[i];
      neb.sprite.y += neb.speed * this.warpMultiplier * dt;
      neb.sprite.x += neb.driftX * dt;
      if (neb.sprite.y > height + 220) {
        neb.sprite.y = -220;
        neb.sprite.x = Phaser.Math.Between(0, width);
      }
      if (neb.sprite.x < -220) neb.sprite.x = width + 200;
      else if (neb.sprite.x > width + 220) neb.sprite.x = -200;
    }

    for (let i = 0; i < this.stars.length; i++) {
      const star = this.stars[i];
      star.sprite.y += star.speed * this.warpMultiplier * dt;
      if (this.warpMultiplier > 1.5) {
        star.sprite.scaleY = star.sprite.scaleX * Math.min(4, this.warpMultiplier * 0.85);
      } else {
        star.sprite.scaleY = star.sprite.scaleX;
      }

      const twinkle = 0.78 + 0.22 * Math.sin(this.elapsed * star.twinkleSpeed + star.twinkleOffset);
      star.sprite.alpha = star.baseAlpha * twinkle;

      if (star.sprite.y > height + 12) {
        star.sprite.y = -12;
        star.sprite.x = Phaser.Math.Between(0, width);
      }
    }
  }

  public destroy(): void {
    for (const s of this.stars) s.sprite.destroy();
    for (const n of this.nebulae) n.sprite.destroy();
    this.stars.length = 0;
    this.nebulae.length = 0;
  }
}

import Phaser from 'phaser';

export class EffectsManager {
  private scene: Phaser.Scene;
  private cyanBurst: Phaser.GameObjects.Particles.ParticleEmitter;
  private explosionBurst: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkBurst: Phaser.GameObjects.Particles.ParticleEmitter;
  private rockBurst: Phaser.GameObjects.Particles.ParticleEmitter;
  private thrusterEmitter: Phaser.GameObjects.Particles.ParticleEmitter;
  private lastShakeTime = 0;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    this.thrusterEmitter = scene.add.particles(0, 0, 'particle-glow', {
      lifespan: { min: 140, max: 240 },
      speedY: { min: 90, max: 160 },
      speedX: { min: -16, max: 16 },
      scale: { start: 0.36, end: 0 },
      alpha: { start: 0.7, end: 0 },
      tint: [0x00f2ff, 0x38bdf8, 0x2563eb],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
      maxParticles: 70,
    });
    this.thrusterEmitter.setDepth(4);

    this.cyanBurst = scene.add.particles(0, 0, 'particle-glow', {
      lifespan: { min: 220, max: 440 },
      speed: { min: 55, max: 210 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x00f2ff, 0x38bdf8, 0xffffff],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
      maxParticles: 90,
    });
    this.cyanBurst.setDepth(15);

    this.explosionBurst = scene.add.particles(0, 0, 'particle-glow', {
      lifespan: { min: 260, max: 560 },
      speed: { min: 45, max: 260 },
      scale: { start: 0.95, end: 0 },
      alpha: { start: 0.95, end: 0 },
      tint: [0xf43f8e, 0xa855f7, 0x38bdf8, 0xffffff],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
      maxParticles: 140,
    });
    this.explosionBurst.setDepth(15);

    this.sparkBurst = scene.add.particles(0, 0, 'particle-spark', {
      lifespan: { min: 140, max: 300 },
      speed: { min: 90, max: 290 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xffffff, 0x67e8f9, 0xf472b6],
      blendMode: Phaser.BlendModes.ADD,
      emitting: false,
      maxParticles: 100,
    });
    this.sparkBurst.setDepth(16);

    this.rockBurst = scene.add.particles(0, 0, 'particle-spark', {
      lifespan: { min: 220, max: 460 },
      speed: { min: 50, max: 190 },
      scale: { start: 0.7, end: 0 },
      alpha: { start: 0.9, end: 0 },
      tint: [0x94a3b8, 0x64748b, 0x38bdf8],
      emitting: false,
      maxParticles: 70,
    });
    this.rockBurst.setDepth(14);
  }

  public emitThruster(x: number, y: number): void {
    this.thrusterEmitter.emitParticleAt(x - 7, y, 1);
    this.thrusterEmitter.emitParticleAt(x + 7, y, 1);
  }

  public hitSpark(x: number, y: number, isPlayerHit = false): void {
    if (isPlayerHit) {
      this.cyanBurst.emitParticleAt(x, y, 12);
    } else {
      this.sparkBurst.emitParticleAt(x, y, 5);
    }
  }

  public explodeEnemy(x: number, y: number, scale = 1): void {
    const count = Math.round(14 * scale);
    this.explosionBurst.emitParticleAt(x, y, count);
    this.sparkBurst.emitParticleAt(x, y, Math.round(10 * scale));
    this.spawnShockwave(x, y, 36 * scale, 0xf43f8e);
  }

  public explodeAsteroid(x: number, y: number): void {
    this.rockBurst.emitParticleAt(x, y, 16);
    this.sparkBurst.emitParticleAt(x, y, 6);
  }

  public powerUpFlash(x: number, y: number): void {
    this.cyanBurst.emitParticleAt(x, y, 18);
    this.spawnShockwave(x, y, 42, 0x00f2ff);
  }

  public bossExplosion(x: number, y: number): void {
    this.explosionBurst.emitParticleAt(x, y, 32);
    this.sparkBurst.emitParticleAt(x, y, 22);
    this.spawnShockwave(x, y, 110, 0xe879f9);
    this.shake(220, 0.011);
  }

  public shake(durationMs = 130, intensity = 0.006): void {
    const now = this.scene.time.now;
    if (now - this.lastShakeTime < 90) return;
    this.lastShakeTime = now;
    this.scene.cameras.main.shake(durationMs, intensity, false);
  }

  private spawnShockwave(x: number, y: number, maxRadius: number, color: number): void {
    const ring = this.scene.add.circle(x, y, 6);
    ring.setStrokeStyle(2.2, color, 0.9);
    ring.setFillStyle(color, 0);
    ring.setDepth(14);
    ring.setBlendMode(Phaser.BlendModes.ADD);

    this.scene.tweens.add({
      targets: ring,
      radius: maxRadius,
      alpha: 0,
      duration: 280,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  public destroy(): void {
    this.thrusterEmitter.destroy();
    this.cyanBurst.destroy();
    this.explosionBurst.destroy();
    this.sparkBurst.destroy();
    this.rockBurst.destroy();
  }
}

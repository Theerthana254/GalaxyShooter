import Phaser from 'phaser';
import { StarfieldBackground } from '../systems/StarfieldBackground';

export class MainMenuScene extends Phaser.Scene {
  private starfield: StarfieldBackground | null = null;
  private showcaseShip: Phaser.GameObjects.Image | null = null;
  private elapsed = 0;

  constructor() {
    super('MainMenuScene');
  }

  public create(): void {
    this.starfield = new StarfieldBackground(this);

    const { width, height } = this.scale;
    this.showcaseShip = this.add
      .image(width * 0.5, height * 0.78, 'player-ship')
      .setScale(0.9)
      .setAlpha(0.28)
      .setDepth(-5);

    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.starfield?.resize(gameSize.width, gameSize.height);
    if (this.showcaseShip) {
      this.showcaseShip.setPosition(gameSize.width * 0.5, gameSize.height * 0.78);
    }
  }

  public update(_time: number, delta: number): void {
    this.elapsed += delta * 0.001;
    this.starfield?.update(delta);
    if (this.showcaseShip) {
      const { width, height } = this.scale;
      this.showcaseShip.x = width * 0.5 + Math.sin(this.elapsed * 0.8) * 32;
      this.showcaseShip.y = height * 0.78 + Math.cos(this.elapsed * 1.4) * 10;
    }
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    this.starfield?.destroy();
    this.starfield = null;
    this.showcaseShip = null;
  }
}

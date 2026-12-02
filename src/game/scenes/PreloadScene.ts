import Phaser from 'phaser';
import { generateGameTextures } from '../systems/TextureGenerator';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  public create(): void {
    generateGameTextures(this);
    this.scene.start('MainMenuScene');
  }
}

import Phaser from 'phaser';
import { createPhaserConfig } from './config/gameConfig';
import { GameScene, TouchInputState } from './scenes/GameScene';
import { audioSystem } from './systems/AudioSystem';
import { ScoreSystem } from './systems/ScoreSystem';
import { GameBridgeCallbacks } from './types';

export class GalaxyGameController {
  private game: Phaser.Game | null = null;
  private currentLevel = 1;

  public mount(container: HTMLElement, callbacks: GameBridgeCallbacks): void {
    if (this.game) return;
    const config = createPhaserConfig(container);
    this.game = new Phaser.Game(config);
    this.game.registry.set('bridge', callbacks);
    this.game.registry.set('scoreSystem', new ScoreSystem());
  }

  public unmount(): void {
    if (!this.game) return;
    this.game.destroy(true);
    this.game = null;
  }

  public startNewGame(): void {
    if (!this.game) return;
    audioSystem.unlock();
    this.currentLevel = 1;
    this.game.registry.remove('carryPowerUp');

    const bridge = this.game.registry.get('bridge') as GameBridgeCallbacks | undefined;
    bridge?.onScreenChange('playing');

    this.game.scene.stop('MainMenuScene');
    this.game.scene.stop('GameScene');
    this.game.scene.start('GameScene', { level: 1, resetSession: true });
  }

  public continueNextLevel(): void {
    if (!this.game) return;
    audioSystem.unlock();
    this.currentLevel = Math.min(5, this.currentLevel + 1);

    const bridge = this.game.registry.get('bridge') as GameBridgeCallbacks | undefined;
    bridge?.onScreenChange('playing');

    this.game.scene.stop('GameScene');
    this.game.scene.start('GameScene', { level: this.currentLevel, resetSession: false });
  }

  public pauseGame(): void {
    if (!this.game) return;
    if (this.game.scene.isActive('GameScene')) {
      this.game.scene.pause('GameScene');
      const bridge = this.game.registry.get('bridge') as GameBridgeCallbacks | undefined;
      bridge?.onScreenChange('paused');
    }
  }

  public resumeGame(): void {
    if (!this.game) return;
    if (this.game.scene.isPaused('GameScene')) {
      this.game.scene.resume('GameScene');
      const bridge = this.game.registry.get('bridge') as GameBridgeCallbacks | undefined;
      bridge?.onScreenChange('playing');
    }
  }

  public returnToMainMenu(): void {
    if (!this.game) return;
    this.currentLevel = 1;
    this.game.registry.remove('carryPowerUp');
    const scoreSys = this.game.registry.get('scoreSystem') as ScoreSystem | undefined;
    scoreSys?.resetGame();

    this.game.scene.stop('GameScene');
    this.game.scene.start('MainMenuScene');

    const bridge = this.game.registry.get('bridge') as GameBridgeCallbacks | undefined;
    bridge?.onScreenChange('menu');
  }

  public setTouchInput(input: Partial<TouchInputState>): void {
    if (!this.game) return;
    const scene = this.game.scene.getScene('GameScene') as GameScene | null;
    if (scene && this.game.scene.isActive('GameScene')) {
      scene.setTouchInput(input);
    }
  }
}

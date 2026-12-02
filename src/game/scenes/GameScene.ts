import Phaser from 'phaser';
import { INITIAL_LIVES_PER_LEVEL, LevelDefinition, getLevelConfig } from '../config/levelConfig';
import { Asteroid } from '../entities/Asteroid';
import { Boss } from '../entities/Boss';
import { Bullet } from '../entities/Bullet';
import { Enemy } from '../entities/Enemy';
import { Player, PlayerInputState } from '../entities/Player';
import { PowerUp } from '../entities/PowerUp';
import { audioSystem } from '../systems/AudioSystem';
import { CollisionSystem } from '../systems/CollisionSystem';
import { EffectsManager } from '../systems/EffectsManager';
import { EnemySpawner } from '../systems/EnemySpawner';
import { ScoreSystem } from '../systems/ScoreSystem';
import { StarfieldBackground } from '../systems/StarfieldBackground';
import { GameBridgeCallbacks, PowerUpKind } from '../types';

export interface GameSceneInitData {
  level?: number;
  resetSession?: boolean;
}

export interface TouchInputState {
  moveX: number;
  moveY: number;
  firing: boolean;
}

export class GameScene extends Phaser.Scene {
  private levelConfig!: LevelDefinition;
  private lives = INITIAL_LIVES_PER_LEVEL;
  private levelTransitioning = false;
  private gameEnded = false;

  private starfield!: StarfieldBackground;
  private effects!: EffectsManager;
  private spawner!: EnemySpawner;
  private scoreSystem!: ScoreSystem;

  private player!: Player;
  private boss!: Boss;
  private playerBullets!: Phaser.Physics.Arcade.Group;
  private enemyBullets!: Phaser.Physics.Arcade.Group;
  private enemies!: Phaser.Physics.Arcade.Group;
  private asteroids!: Phaser.Physics.Arcade.Group;
  private powerUps!: Phaser.Physics.Arcade.Group;
  private enemyHpGraphics!: Phaser.GameObjects.Graphics;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    fire: Phaser.Input.Keyboard.Key;
  };

  private pointerActive = false;
  private pointerX = 0;
  private pointerY = 0;
  private mouseFiring = false;
  private touchInput: TouchInputState = { moveX: 0, moveY: 0, firing: false };
  private lastPowerUpHudTick = 0;
  private hudDirty = true;

  constructor() {
    super('GameScene');
  }

  public init(data: GameSceneInitData): void {
    const levelNum = data?.level ?? 1;
    this.levelConfig = getLevelConfig(levelNum);
    this.lives = INITIAL_LIVES_PER_LEVEL;
    this.levelTransitioning = false;
    this.gameEnded = false;
    this.pointerActive = false;
    this.mouseFiring = false;
    this.touchInput = { moveX: 0, moveY: 0, firing: false };
    this.hudDirty = true;

    let scoreSys = this.registry.get('scoreSystem') as ScoreSystem | undefined;
    if (!scoreSys) {
      scoreSys = new ScoreSystem();
      this.registry.set('scoreSystem', scoreSys);
    }
    if (data?.resetSession) {
      scoreSys.resetGame();
    } else {
      scoreSys.startNewLevel();
    }
    this.scoreSystem = scoreSys;
  }

  public create(): void {
    const { width, height } = this.scale;

    this.starfield = new StarfieldBackground(this);
    this.effects = new EffectsManager(this);
    this.spawner = new EnemySpawner();

    // Object pools
    this.playerBullets = this.physics.add.group({
      classType: Bullet,
      maxSize: 90,
      runChildUpdate: false,
    });

    this.enemyBullets = this.physics.add.group({
      classType: Bullet,
      maxSize: 150,
      runChildUpdate: false,
    });

    this.enemies = this.physics.add.group({
      classType: Enemy,
      maxSize: 24,
      runChildUpdate: false,
    });

    this.asteroids = this.physics.add.group({
      classType: Asteroid,
      maxSize: 16,
      runChildUpdate: false,
    });

    this.powerUps = this.physics.add.group({
      classType: PowerUp,
      maxSize: 10,
      runChildUpdate: false,
    });

    this.enemyHpGraphics = this.add.graphics().setDepth(12);

    this.player = new Player(this, width * 0.5, height - 92);
    if (this.levelConfig.level === 1) {
      this.player.resetFull();
    } else {
      const carryPowerUp = this.registry.get('carryPowerUp') as
        | { kind: PowerUpKind | null; remainingMs: number; hasShield: boolean }
        | undefined;
      if (carryPowerUp) {
        this.player.hasShield = carryPowerUp.hasShield;
        if (carryPowerUp.kind && carryPowerUp.remainingMs > 0) {
          this.player.activePowerUp = carryPowerUp.kind;
          this.player.powerUpExpiresAt = this.time.now + carryPowerUp.remainingMs;
        }
      }
      this.player.resetForLevel(width * 0.5, height - 92);
    }

    this.boss = new Boss(this, width * 0.5, -140);
    this.add.existing(this.boss);
    this.physics.add.existing(this.boss);
    this.boss.deactivate();

    CollisionSystem.register(
      this,
      this.player,
      this.boss,
      this.playerBullets,
      this.enemyBullets,
      this.enemies,
      this.asteroids,
      this.powerUps,
      {
        onPlayerBulletHitEnemy: (b, e) => this.handleBulletHitEnemy(b, e),
        onPlayerBulletHitAsteroid: (b, a) => this.handleBulletHitAsteroid(b, a),
        onPlayerBulletHitBoss: (b, targetBoss) => this.handleBulletHitBoss(b, targetBoss),
        onEnemyBulletHitPlayer: (_p, b) => {
          b.deactivate();
          this.handlePlayerHit(b.x, b.y);
        },
        onEnemyCollidePlayer: (_p, e) => {
          this.effects.explodeEnemy(e.x, e.y, 0.9);
          audioSystem.playExplosion('small');
          e.deactivate();
          this.handleEnemyKilled(e.scoreValue, e.x, e.y, false);
          this.handlePlayerHit(this.player.x, this.player.y);
        },
        onAsteroidCollidePlayer: (_p, a) => {
          this.effects.explodeAsteroid(a.x, a.y);
          audioSystem.playExplosion('small');
          a.deactivate();
          this.handlePlayerHit(this.player.x, this.player.y);
        },
        onBossCollidePlayer: () => {
          this.handlePlayerHit(this.player.x, this.player.y);
        },
        onPlayerCollectPowerUp: (_p, pu) => this.handleCollectPowerUp(pu),
      }
    );

    this.setupInput();
    this.scale.on('resize', this.handleResize, this);
    this.events.on(Phaser.Scenes.Events.PAUSE, this.handlePauseOrResume, this);
    this.events.on(Phaser.Scenes.Events.RESUME, this.handlePauseOrResume, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.handleShutdown, this);

    this.spawner.resetForLevel(this.time.now, this.levelConfig);

    // Level entrance visual transition
    this.cameras.main.fadeIn(320, 4, 7, 20);
    this.starfield.setWarp(2.8);
    this.time.delayedCall(650, () => {
      if (this.starfield && !this.levelTransitioning) {
        this.starfield.setWarp(1);
      }
    });

    this.showLevelBanner();

    if (this.levelConfig.isBossLevel) {
      this.startBossEntrance();
    }

    this.emitHud();
  }

  public setTouchInput(next: Partial<TouchInputState>): void {
    if (next.moveX !== undefined) this.touchInput.moveX = next.moveX;
    if (next.moveY !== undefined) this.touchInput.moveY = next.moveY;
    if (next.firing !== undefined) this.touchInput.firing = next.firing;
    if (Math.abs(this.touchInput.moveX) > 0.05 || Math.abs(this.touchInput.moveY) > 0.05) {
      this.pointerActive = false;
    }
  }

  private setupInput(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        fire: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      };
    }

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch) return;
      this.pointerActive = true;
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      audioSystem.unlock();
      if (pointer.wasTouch) return;
      if (pointer.leftButtonDown()) {
        this.mouseFiring = true;
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (pointer.wasTouch) return;
      if (!pointer.leftButtonDown()) {
        this.mouseFiring = false;
      }
    });
  }

  private showLevelBanner(): void {
    const { width, height } = this.scale;
    const label = this.add
      .text(
        width * 0.5,
        height * 0.36,
        `LEVEL ${this.levelConfig.level}\n${this.levelConfig.name}`,
        {
          fontFamily: 'Orbitron, Rajdhani, system-ui, sans-serif',
          fontSize: width < 520 ? '24px' : '34px',
          fontStyle: 'bold',
          color: '#e0f2fe',
          align: 'center',
          stroke: '#0284c7',
          strokeThickness: 4,
          shadow: {
            offsetX: 0,
            offsetY: 0,
            color: '#00f2ff',
            blur: 16,
            fill: true,
          },
        }
      )
      .setOrigin(0.5)
      .setDepth(30)
      .setAlpha(0)
      .setScale(0.9);

    this.tweens.add({
      targets: label,
      alpha: 1,
      scale: 1,
      duration: 280,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.time.delayedCall(1200, () => {
          this.tweens.add({
            targets: label,
            alpha: 0,
            y: label.y - 24,
            duration: 380,
            ease: 'Cubic.easeIn',
            onComplete: () => label.destroy(),
          });
        });
      },
    });
  }

  private startBossEntrance(): void {
    const { width, height } = this.scale;
    audioSystem.playBossAppearance();
    this.effects.shake(300, 0.008);

    const warn = this.add
      .text(width * 0.5, height * 0.24, 'WARNING // OMEGA VOID LEVIATHAN', {
        fontFamily: 'Orbitron, system-ui, sans-serif',
        fontSize: width < 520 ? '15px' : '22px',
        fontStyle: 'bold',
        color: '#fda4af',
        stroke: '#881337',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(31);

    this.tweens.add({
      targets: warn,
      alpha: 0.2,
      yoyo: true,
      repeat: 5,
      duration: 180,
      onComplete: () => warn.destroy(),
    });

    this.boss.spawnFromConfig(this.levelConfig, width, () => {
      this.hudDirty = true;
    });
  }

  public update(time: number, delta: number): void {
    const dt = Math.min(delta, 50) * 0.001;
    const { width, height } = this.scale;

    this.starfield.update(delta);

    if (this.gameEnded) return;

    // Input aggregation
    const input = this.gatherPlayerInput();
    if (!this.levelTransitioning) {
      const expired = this.player.updatePlayer(
        dt,
        time,
        input,
        width,
        height,
        (tx, ty) => this.effects.emitThruster(tx, ty),
        (bx, by, vx, vy) => {
          const bullet = this.playerBullets.get() as Bullet | null;
          if (bullet) {
            bullet.fire(bx, by, vx, vy, 1, 'bullet-player', 8);
            audioSystem.playLaser(this.player.activePowerUp === 'spread');
          }
        }
      );
      if (expired) this.hudDirty = true;
    }

    // Spawner
    if (!this.levelTransitioning) {
      this.spawner.update(
        time,
        width,
        this.levelConfig,
        this.enemies,
        this.asteroids,
        this.scoreSystem.levelEnemiesDestroyed
      );
    }

    // Update bullets
    const playerBulletChildren = this.playerBullets.getChildren() as Bullet[];
    for (let i = 0; i < playerBulletChildren.length; i++) {
      const b = playerBulletChildren[i];
      if (!b.active) continue;
      if (b.y < -40 || b.y > height + 40 || b.x < -40 || b.x > width + 40) {
        b.deactivate();
      }
    }

    const enemyBulletChildren = this.enemyBullets.getChildren() as Bullet[];
    for (let i = 0; i < enemyBulletChildren.length; i++) {
      const b = enemyBulletChildren[i];
      if (!b.active) continue;
      if (b.y > height + 40 || b.y < -40 || b.x < -40 || b.x > width + 40) {
        b.deactivate();
      }
    }

    // Update enemies & draw mini HP bars for multi-HP damaged enemies
    this.enemyHpGraphics.clear();
    const enemyChildren = this.enemies.getChildren() as Enemy[];
    for (let i = 0; i < enemyChildren.length; i++) {
      const enemy = enemyChildren[i];
      if (!enemy.active) continue;
      enemy.updateEnemy(
        dt,
        time,
        width,
        height,
        this.player.x,
        this.player.y,
        (fx, fy, vx, vy) => {
          const eb = this.enemyBullets.get() as Bullet | null;
          if (eb) {
            eb.fire(fx, fy, vx, vy, 1, 'bullet-enemy', 7);
          }
        }
      );

      if (enemy.active && enemy.maxHp > 1 && enemy.hp < enemy.maxHp) {
        const barW = 36;
        const bx = enemy.x - barW * 0.5;
        const by = enemy.y - enemy.height * 0.48 - 8;
        this.enemyHpGraphics.fillStyle(0x090d24, 0.85);
        this.enemyHpGraphics.fillRect(bx - 1, by - 1, barW + 2, 6);
        this.enemyHpGraphics.fillStyle(0xf43f8e, 1);
        this.enemyHpGraphics.fillRect(bx, by, barW * (enemy.hp / enemy.maxHp), 4);
      }
    }

    // Update asteroids
    const asteroidChildren = this.asteroids.getChildren() as Asteroid[];
    for (let i = 0; i < asteroidChildren.length; i++) {
      asteroidChildren[i].updateAsteroid(dt, time, width, height);
    }

    // Update power-ups
    const powerUpChildren = this.powerUps.getChildren() as PowerUp[];
    for (let i = 0; i < powerUpChildren.length; i++) {
      powerUpChildren[i].updateItem(dt, height);
    }

    // Update boss
    if (this.levelConfig.isBossLevel && this.boss.active) {
      this.boss.updateBoss(
        dt,
        time,
        width,
        this.player.x,
        this.player.y,
        (fx, fy, vx, vy, isHeavy) => {
          const eb = this.enemyBullets.get() as Bullet | null;
          if (eb) {
            eb.fire(
              fx,
              fy,
              vx,
              vy,
              1,
              isHeavy ? 'bullet-boss' : 'bullet-enemy',
              isHeavy ? 10 : 7
            );
          }
        }
      );
    }

    // Periodic powerup timer sync without excessive React renders
    if (this.player.activePowerUp && time - this.lastPowerUpHudTick > 250) {
      this.lastPowerUpHudTick = time;
      this.hudDirty = true;
    }

    if (this.hudDirty) {
      this.hudDirty = false;
      this.emitHud();
    }
  }

  private gatherPlayerInput(): PlayerInputState {
    let moveX = this.touchInput.moveX;
    let moveY = this.touchInput.moveY;

    if (this.cursors && this.wasd) {
      if (this.cursors.left.isDown || this.wasd.left.isDown) moveX -= 1;
      if (this.cursors.right.isDown || this.wasd.right.isDown) moveX += 1;
      if (this.cursors.up.isDown || this.wasd.up.isDown) moveY -= 1;
      if (this.cursors.down.isDown || this.wasd.down.isDown) moveY += 1;
    }

    if (Math.abs(moveX) > 0.05 || Math.abs(moveY) > 0.05) {
      this.pointerActive = false;
    }

    const keyFiring = Boolean(this.wasd?.fire?.isDown || this.cursors?.space?.isDown);
    const firing = keyFiring || this.mouseFiring || this.touchInput.firing;

    return {
      moveX,
      moveY,
      firing,
      pointerActive: this.pointerActive,
      pointerX: this.pointerX,
      pointerY: this.pointerY,
    };
  }

  private handleBulletHitEnemy(bullet: Bullet, enemy: Enemy): void {
    const bx = bullet.x;
    const by = bullet.y;
    const dmg = bullet.damage;
    bullet.deactivate();

    const dead = enemy.takeDamage(dmg, this.time.now);
    if (dead) {
      const ex = enemy.x;
      const ey = enemy.y;
      const score = enemy.scoreValue;
      const scale = enemy.kind === 'cruiser' ? 1.45 : enemy.kind === 'viper' ? 1.15 : 0.9;
      enemy.deactivate();
      this.effects.explodeEnemy(ex, ey, scale);
      audioSystem.playExplosion(enemy.kind === 'cruiser' ? 'medium' : 'small');
      this.handleEnemyKilled(score, ex, ey, true);
    } else {
      this.effects.hitSpark(bx, by, false);
      audioSystem.playEnemyHit();
    }
  }

  private handleBulletHitAsteroid(bullet: Bullet, asteroid: Asteroid): void {
    const bx = bullet.x;
    const by = bullet.y;
    const dmg = bullet.damage;
    bullet.deactivate();

    const dead = asteroid.takeDamage(dmg, this.time.now);
    if (dead) {
      const ax = asteroid.x;
      const ay = asteroid.y;
      const pts = asteroid.scoreValue;
      asteroid.deactivate();
      this.effects.explodeAsteroid(ax, ay);
      audioSystem.playExplosion('small');
      this.scoreSystem.addBonusPoints(pts);
      this.hudDirty = true;
    } else {
      this.effects.hitSpark(bx, by, false);
      audioSystem.playEnemyHit();
    }
  }

  private handleBulletHitBoss(bullet: Bullet, boss: Boss): void {
    const bx = bullet.x;
    const by = bullet.y;
    const dmg = bullet.damage;
    bullet.deactivate();

    if (boss.isEntering || boss.isDying) return;

    const dead = boss.takeDamage(dmg, this.time.now);
    this.effects.hitSpark(bx, by, false);
    audioSystem.playEnemyHit();
    this.hudDirty = true;

    if (dead) {
      this.triggerBossVictory();
    }
  }

  private handleEnemyKilled(
    points: number,
    x: number,
    y: number,
    canDropPowerUp: boolean
  ): void {
    if (this.levelTransitioning || this.gameEnded) return;

    this.scoreSystem.addEnemyKill(points);
    this.hudDirty = true;

    if (canDropPowerUp && Math.random() < this.levelConfig.powerUpDropChance) {
      const pu = this.powerUps.get() as PowerUp | null;
      if (pu) {
        const kinds: PowerUpKind[] = ['spread', 'rapid', 'shield'];
        const pick = kinds[Math.floor(Math.random() * kinds.length)];
        pu.spawn(x, y, pick);
      }
    }

    if (
      !this.levelConfig.isBossLevel &&
      this.scoreSystem.levelEnemiesDestroyed >= this.levelConfig.targetEnemies
    ) {
      this.completeCurrentLevel();
    }
  }

  private handleCollectPowerUp(powerUp: PowerUp): void {
    const kind = powerUp.kind;
    const px = powerUp.x;
    const py = powerUp.y;
    powerUp.deactivate();

    this.player.grantPowerUp(kind, this.time.now);
    this.scoreSystem.addBonusPoints(75);
    this.effects.powerUpFlash(px, py);
    audioSystem.playPowerUp();
    this.hudDirty = true;
  }

  private handlePlayerHit(hitX: number, hitY: number): void {
    if (this.levelTransitioning || this.gameEnded) return;

    const outcome = this.player.tryAbsorbOrDamage(this.time.now);
    if (outcome === 'ignored') return;

    if (outcome === 'shielded') {
      this.effects.hitSpark(hitX, hitY, true);
      this.effects.shake(110, 0.005);
      audioSystem.playPowerUp();
      this.hudDirty = true;
      return;
    }

    this.lives = Math.max(0, this.lives - 1);
    this.effects.hitSpark(this.player.x, this.player.y, true);
    this.effects.shake(180, 0.01);
    audioSystem.playPlayerDamage();
    this.hudDirty = true;

    if (this.lives <= 0) {
      this.triggerGameOver();
    }
  }

  private completeCurrentLevel(): void {
    this.levelTransitioning = true;
    this.starfield.setWarp(4.4);
    audioSystem.playLevelComplete();

    // Cleanly clear remaining active hazards
    for (const e of this.enemies.getChildren() as Enemy[]) {
      if (e.active) {
        this.effects.explodeEnemy(e.x, e.y, 0.7);
        e.deactivate();
      }
    }
    for (const b of this.enemyBullets.getChildren() as Bullet[]) {
      if (b.active) b.deactivate();
    }
    for (const a of this.asteroids.getChildren() as Asteroid[]) {
      if (a.active) a.deactivate();
    }

    this.registry.set('carryPowerUp', {
      kind: this.player.activePowerUp,
      remainingMs: this.player.getPowerUpRemainingMs(this.time.now),
      hasShield: this.player.hasShield,
    });

    this.emitHud();

    this.time.delayedCall(720, () => {
      const bridge = this.registry.get('bridge') as GameBridgeCallbacks | undefined;
      bridge?.onLevelComplete({
        level: this.levelConfig.level,
        levelName: this.levelConfig.name,
        enemiesDestroyed: this.scoreSystem.levelEnemiesDestroyed,
        levelScore: this.scoreSystem.levelScore,
        totalScore: this.scoreSystem.totalScore,
      });
    });
  }

  private triggerBossVictory(): void {
    this.boss.isDying = true;
    this.levelTransitioning = true;
    this.gameEnded = true;

    for (const b of this.enemyBullets.getChildren() as Bullet[]) {
      if (b.active) b.deactivate();
    }

    const bx = this.boss.x;
    const by = this.boss.y;

    this.effects.bossExplosion(bx - 42, by - 16);
    audioSystem.playExplosion('large');

    this.time.delayedCall(260, () => {
      if (!this.scene.isActive()) return;
      this.effects.bossExplosion(bx + 48, by + 18);
      audioSystem.playExplosion('medium');
    });

    this.time.delayedCall(540, () => {
      if (!this.scene.isActive()) return;
      this.effects.bossExplosion(bx, by);
      audioSystem.playExplosion('large');
      this.boss.deactivate();
      this.scoreSystem.addEnemyKill(2000);
      this.emitHud();
      audioSystem.playVictory();
    });

    this.time.delayedCall(1250, () => {
      const bridge = this.registry.get('bridge') as GameBridgeCallbacks | undefined;
      bridge?.onVictory({
        finalScore: this.scoreSystem.totalScore,
        levelReached: this.levelConfig.level,
        levelName: this.levelConfig.name,
        enemiesDestroyed: this.scoreSystem.totalEnemiesDestroyed,
      });
    });
  }

  private triggerGameOver(): void {
    this.gameEnded = true;
    this.effects.explodeEnemy(this.player.x, this.player.y, 1.8);
    this.effects.shake(260, 0.014);
    this.player.disableBody(true, true);
    audioSystem.playExplosion('large');

    this.time.delayedCall(620, () => {
      audioSystem.playGameOver();
      const bridge = this.registry.get('bridge') as GameBridgeCallbacks | undefined;
      bridge?.onGameOver({
        finalScore: this.scoreSystem.totalScore,
        levelReached: this.levelConfig.level,
        levelName: this.levelConfig.name,
        enemiesDestroyed: this.scoreSystem.totalEnemiesDestroyed,
      });
    });
  }

  private emitHud(): void {
    const bridge = this.registry.get('bridge') as GameBridgeCallbacks | undefined;
    if (!bridge) return;

    bridge.onHudUpdate({
      level: this.levelConfig.level,
      levelName: this.levelConfig.name,
      score: this.scoreSystem.totalScore,
      lives: this.lives,
      maxLives: INITIAL_LIVES_PER_LEVEL,
      enemiesDestroyed: this.scoreSystem.levelEnemiesDestroyed,
      targetEnemies: this.levelConfig.targetEnemies,
      isBossLevel: this.levelConfig.isBossLevel,
      bossName: this.boss?.bossName ?? this.levelConfig.bossConfig?.name ?? 'BOSS',
      bossHp: this.boss?.hp ?? this.levelConfig.bossConfig?.hp ?? 0,
      bossMaxHp: this.boss?.maxHp ?? this.levelConfig.bossConfig?.hp ?? 1,
      activePowerUp: this.player?.activePowerUp ?? null,
      powerUpRemainingMs: this.player ? this.player.getPowerUpRemainingMs(this.time.now) : 0,
      hasShield: this.player?.hasShield ?? false,
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const { width, height } = gameSize;
    this.physics.world.setBounds(0, 0, width, height);
    this.starfield?.resize(width, height);
    if (this.player?.active) {
      this.player.x = Phaser.Math.Clamp(this.player.x, 28, width - 28);
      this.player.y = Phaser.Math.Clamp(this.player.y, 64, height - 34);
    }
  }

  private handlePauseOrResume(): void {
    this.pointerActive = false;
    this.mouseFiring = false;
    this.touchInput = { moveX: 0, moveY: 0, firing: false };
    this.input.keyboard?.resetKeys();
  }

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    this.events.off(Phaser.Scenes.Events.PAUSE, this.handlePauseOrResume, this);
    this.events.off(Phaser.Scenes.Events.RESUME, this.handlePauseOrResume, this);
    this.input.off('pointermove');
    this.input.off('pointerdown');
    this.input.off('pointerup');
    this.tweens.killAll();
    this.time.removeAllEvents();
    this.starfield?.destroy();
    this.effects?.destroy();
    this.enemyHpGraphics?.destroy();
  }
}

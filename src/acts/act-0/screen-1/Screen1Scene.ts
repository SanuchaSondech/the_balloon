import Phaser from 'phaser';
import { act0Background } from '../background';
import { playFrameLoop } from '../../../shared/backgrounds/playFrameLoop';
import { enableClick } from '../../../shared/interactions/click';
import { enableHoverOutline } from '../../../shared/interactions/hover';
import { screen1Assets } from './assets';
import { screen1Layout } from './layout';

const textureKeys = {
  background: ['act0-screen1-background-0', 'act0-screen1-background-1', 'act0-screen1-background-2'],
  gameName: 'act0-screen1-game-name',
  player: 'act0-screen1-player',
  balloon: 'act0-screen1-balloon',
} as const;

export class Screen1Scene extends Phaser.Scene {
  private balloon: Phaser.GameObjects.Image | undefined;
  private balloonHover: Phaser.GameObjects.Image | undefined;
  private gameName: Phaser.GameObjects.Image | undefined;
  private isBalloonFlying: boolean = false;

  // Pixels moved per second. Change this number to change the balloon speed.
  private readonly balloonSpeed: number = 360;

  constructor() {
    super('act-0-screen-1');
  }

  preload(): void {
    this.load.image(textureKeys.background[0], act0Background[0]);
    this.load.image(textureKeys.background[1], act0Background[1]);
    this.load.image(textureKeys.background[2], act0Background[2]);
    this.load.image(textureKeys.gameName, screen1Assets.gameName);
    this.load.image(textureKeys.player, screen1Assets.player);
    this.load.image(textureKeys.balloon, screen1Assets.balloon);
    this.load.image('act0-screen1-balloon-hover', screen1Assets.balloonHover);
  }

  create(): void {
    playFrameLoop(this, textureKeys.background, 3);
    this.createGameName();
    this.createPlayer();
    this.createBalloon();
  }

  update(_time: number, delta: number): void {
    if (!this.isBalloonFlying) {
      return;
    }

    this.moveBalloonUp(delta);

    if (this.hasBalloonLeftTheScreen()) {
      this.removeBalloon();
      this.showGameName();
    }
  }

  private createGameName(): void {
    this.gameName = this.add.image(
      screen1Layout.gameName.x,
      screen1Layout.gameName.y,
      textureKeys.gameName,
    );
    this.gameName.setOrigin(0);
    this.gameName.setScale(screen1Layout.gameName.scale);
    this.gameName.setAlpha(0);
  }

  private createPlayer(): void {
    const player = this.add.image(
      screen1Layout.player.x,
      screen1Layout.player.y,
      textureKeys.player,
    );
    player.setOrigin(0);
    player.setScale(screen1Layout.player.scale);
  }

  private createBalloon(): void {
    this.balloonHover = this.add.image(
      screen1Layout.balloon.x,
      screen1Layout.balloon.y,
      'act0-screen1-balloon-hover',
    );
    this.balloonHover.setOrigin(0);
    this.balloonHover.setVisible(false);

    this.balloon = this.add.image(
      screen1Layout.balloon.x,
      screen1Layout.balloon.y,
      textureKeys.balloon,
    );
    this.balloon.setOrigin(0);
    this.balloon.setScale(screen1Layout.balloon.scale);
    enableClick(this.balloon, this.startBalloonFlight, this);
    enableHoverOutline(this.balloon, this.balloonHover, { color: 0xffd700 });
  }

  private startBalloonFlight(): void {
    if (this.isBalloonFlying) {
      return;
    }

    if (this.balloon === undefined) {
      return;
    }

    this.isBalloonFlying = true;
    this.balloon.disableInteractive();
  }

  private moveBalloonUp(delta: number): void {
    if (this.balloon === undefined) {
      return;
    }

    const secondsSinceLastFrame = delta / 1000;
    const distanceToMove = this.balloonSpeed * secondsSinceLastFrame;
    this.balloon.y = this.balloon.y - distanceToMove;
  }

  private hasBalloonLeftTheScreen(): boolean {
    if (this.balloon === undefined) {
      return false;
    }

    const balloonBottomY = this.balloon.y + this.balloon.height;
    return balloonBottomY < 0;
  }

  private removeBalloon(): void {
    if (this.balloon === undefined) {
      return;
    }

    this.balloon.destroy();
    this.balloon = undefined;

    if (this.balloonHover !== undefined) {
      this.balloonHover.destroy();
    }

    this.balloonHover = undefined;
    this.isBalloonFlying = false;
  }

  private showGameName(): void {
    if (this.gameName === undefined) {
      return;
    }

    this.tweens.add({
      targets: this.gameName,
      alpha: 1,
      duration: 1500,
      ease: 'Linear',
    });
  }
}

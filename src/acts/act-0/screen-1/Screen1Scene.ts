import Phaser from 'phaser';
import { act0Background } from '../background';
import { enableClick } from '../../../shared/interactions/click';
import { enableHoverShadow } from '../../../shared/interactions/hover';
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { screen1Assets } from './assets';
import { screen1Layout } from './layout';

const textureKeys = {
  background: 'act0-screen1-background-0',
  gameName: 'act0-screen1-game-name',
  player: 'act0-screen1-player',
  balloon: 'act0-screen1-balloon',
} as const;

export class Screen1Scene extends Phaser.Scene {
  private balloon: Phaser.GameObjects.Image | undefined;
  private balloonHover: Phaser.GameObjects.Image | undefined;
  private gameName: Phaser.GameObjects.Image | undefined;
  private dialogBox: NormalDialogController;
  private isBalloonFlying: boolean = false;
  private dialogMessageIndex: number = 0;

  // The full balloon flight takes four seconds.
  private readonly balloonFlightDuration: number = 3000;
  private readonly dialogMessages: string[] = [
    '<p>ลูกโป่งทำได้แค่ลอย...</p>',
    '<p>กดที่วัตถุสีสันเพื่อปฏิสัมพันธ์</p>',
  ];

  constructor() {
    super('act-0-screen-1');
    this.dialogBox = new NormalDialogController(this);
  }

  preload(): void {
    this.load.image(textureKeys.background, act0Background[0]);
    this.load.image(textureKeys.gameName, screen1Assets.gameName);
    this.load.image(textureKeys.player, screen1Assets.player);
    this.load.image(textureKeys.balloon, screen1Assets.balloon);
    this.load.image('act0-screen1-balloon-hover', screen1Assets.balloonHover);
  }

  create(): void {
    this.add.image(0, 0, textureKeys.background).setOrigin(0);
    this.createGameName();
    this.createPlayer();
    this.createBalloon();
    this.time.delayedCall(500, this.createDialogBox, [], this);
  }

  private createDialogBox(): void {
    this.dialogMessageIndex = 0;
    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      this.dialogMessages[this.dialogMessageIndex],
      this.showNextDialogMessage,
      this,
    );
    this.dialogMessageIndex += 1;
  }

  private showNextDialogMessage(): void {
    const message = this.dialogMessages[this.dialogMessageIndex];

    if (message === undefined) {
      this.dialogBox.destroy();
      return;
    }

    this.dialogBox.update(message);
    this.dialogMessageIndex += 1;
  }

  private createGameName(): void {
    this.gameName = this.add.image(
      screen1Layout.gameName.x,
      screen1Layout.gameName.y,
      textureKeys.gameName,
    );
    this.gameName.setOrigin(screen1Layout.gameName.origin);
    this.gameName.setScale(screen1Layout.gameName.scale);
    this.gameName.setAlpha(0);
  }

  private createPlayer(): void {
    const player = this.add.image(
      screen1Layout.player.x,
      screen1Layout.player.y,
      textureKeys.player,
    );
    player.setOrigin(screen1Layout.player.origin);
    player.setScale(screen1Layout.player.scale);
  }

  private createBalloon(): void {
    this.balloonHover = this.add.image(
      screen1Layout.balloon.x,
      screen1Layout.balloon.y,
      'act0-screen1-balloon-hover',
    );
    this.balloonHover.setOrigin(screen1Layout.balloon.origin);
    this.balloonHover.setVisible(false);

    this.balloon = this.add.image(
      screen1Layout.balloon.x,
      screen1Layout.balloon.y,
      textureKeys.balloon,
    );
    this.balloon.setOrigin(screen1Layout.balloon.origin);
    this.balloon.setScale(screen1Layout.balloon.scale);
    enableClick(this.balloon, this.startBalloonFlight, this);
    enableHoverShadow(this, this.balloon, this.balloonHover, { color: 0x8b0000 });
  }

  private startBalloonFlight(): void {
    if (this.isBalloonFlying) {
      return;
    }

    const balloon = this.balloon;

    if (balloon === undefined) {
      return;
    }

    this.isBalloonFlying = true;
    balloon.disableInteractive();

    this.tweens.add({
      targets: balloon,
      y: -balloon.displayHeight,
      duration: this.balloonFlightDuration,
      ease: 'Sine.easeIn',
      onComplete: this.finishBalloonFlight,
      callbackScope: this,
    });

    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      '<p>ลูกโป่งลอยขึ้นไปแล้ว...</p>',
      this.destroyCurrentDialog,
      this,
    );
  }

  private finishBalloonFlight(): void {
    this.removeBalloon();
    this.showGameName();
  }

  private destroyCurrentDialog(): void {
    this.dialogBox.destroy();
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
      ease: 'Sine.easeOut',
    });

    this.destroyCurrentDialog();
    this.time.delayedCall(500, this.createNavigateDialog, [], this);
  }

  private createNavigateDialog(): void {
    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      '<p>กดเพื่อไปต่อ</p>',
      this.navigateToNextScene,
      this,
    );
  }

  private navigateToNextScene(): void {
    this.scene.start('act-0-screen-2');
  }
}

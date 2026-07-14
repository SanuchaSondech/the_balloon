import Phaser from 'phaser';
import { act0Background } from '../background';
import { playFrameLoop } from '../../../shared/animations/playFrameLoop';
import { getAnimationDuration } from '../../../shared/settings/gameSettings';
import {
  enableGlobalClickSound,
  loadGlobalClickSound,
} from '../../../shared/sound/clickFeedback';
import { createLayoutImage } from '../../../shared/images/createLayoutImage';
import { transitionWithFade } from '../../../shared/navigation/transitionWithFade';
import { enableClick } from '../../../shared/interactions/click';
import { enableHoverShadow } from '../../../shared/interactions/hover';
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { getActTexts } from '../texts';
import { act0Sounds } from '../sounds';
import { gameSound } from '../../../shared/sound/gameSound';
import { screen1Assets } from './assets';
import { screen1Layout } from './layout';

export const textureKeys = {
  background: 'act0-screen1-background-0',
  background1: 'act0-screen1-background-1',
  gameName: 'act0-screen1-game-name',
  player: 'act0-screen1-player',
  balloon: 'act0-screen1-balloon',
  balloonHover: 'act0-screen1-balloon-hover',
} as const;

export const audioKeys = {
  ambience: 'act0-ambience',
} as const;

export class Screen1Scene extends Phaser.Scene {
  private balloon: Phaser.GameObjects.Image | undefined;
  private balloonHover: Phaser.GameObjects.Image | undefined;
  private gameName: Phaser.GameObjects.Image | undefined;
  private dialogBox: NormalDialogController;
  private isBalloonFlying: boolean = false;

  // The full balloon flight takes four seconds.
  private readonly balloonFlightDuration: number = 3000;

  constructor() {
    super('act-0-screen-1');
    this.dialogBox = new NormalDialogController(this);
  }

  preload(): void {
    loadGlobalClickSound(this);
    this.load.image(textureKeys.background, act0Background[0]);
    this.load.image(textureKeys.background1, act0Background[1]);
    this.load.image(textureKeys.gameName, screen1Assets.gameName);
    this.load.image(textureKeys.player, screen1Assets.player);
    this.load.image(textureKeys.balloon, screen1Assets.balloon);
    this.load.image(textureKeys.balloonHover, screen1Assets.balloonHover);

    this.load.audio(audioKeys.ambience, act0Sounds.ambience);
  }

  create(): void {
    enableGlobalClickSound(this);
    const background = createLayoutImage(
      this,
      textureKeys.background,
      screen1Layout.background,
    );
    playFrameLoop(background, [textureKeys.background, textureKeys.background1], 500);

    this.createGameName();
    this.createPlayer();
    this.createBalloon();
    this.input.once('pointerdown', this.startAmbience, this);
    this.dialogBox.blockInput();
    this.time.delayedCall(1000, this.createDialogBox, [], this);
  }

  private createDialogBox(): void {
    this.dialogBox.showMessages(
      100,
      780,
      1720,
      220,
      getActTexts().screen1.intro,
    );
  }

  private createGameName(): void {
    this.gameName = createLayoutImage(
      this,
      textureKeys.gameName,
      screen1Layout.gameName,
    );
    this.gameName.setAlpha(0);
  }

  private createPlayer(): void {
    createLayoutImage(this, textureKeys.player, screen1Layout.player);
  }

  private createBalloon(): void {
    this.balloonHover = createLayoutImage(
      this,
      textureKeys.balloonHover,
      screen1Layout.balloon,
    );
    this.balloonHover.setVisible(false);

    this.balloon = createLayoutImage(this, textureKeys.balloon, screen1Layout.balloon);
    enableClick(this.balloon, this.startBalloonFlight, this);
    enableHoverShadow(this, this.balloon, this.balloonHover, { color: 0x8b0000 });
  }

  private startAmbience(): void {
    gameSound.playMusic(this, audioKeys.ambience, { volume: 0.2 });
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

    if (this.balloonHover !== undefined) {
      this.tweens.killTweensOf(this.balloonHover);
      this.balloonHover.destroy();
      this.balloonHover = undefined;
    }

    this.tweens.add({
      targets: balloon,
      y: -balloon.displayHeight,
      duration: getAnimationDuration(this.balloonFlightDuration),
      ease: 'Sine.easeIn',
      onComplete: this.finishBalloonFlight,
      callbackScope: this,
    });

    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      getActTexts().screen1.balloonFlying,
      this.dialogBox.destroy,
      this.dialogBox,
    );
  }

  private finishBalloonFlight(): void {
    this.removeBalloon();
    this.showGameName();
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
      duration: getAnimationDuration(1500),
      ease: 'Sine.easeOut',
    });

    this.dialogBox.destroy();
    this.time.delayedCall(500, this.createNavigateDialog, [], this);
  }

  private createNavigateDialog(): void {
    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      getActTexts().common.continue,
      this.navigateToNextScene,
      this,
    );
  }

  private navigateToNextScene(): void {
    transitionWithFade(this, 'act-0-screen-2');
  }
}

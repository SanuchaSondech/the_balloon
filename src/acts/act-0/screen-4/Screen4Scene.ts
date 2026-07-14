import Phaser from 'phaser';
import { act0Background } from '../background';
import { playFrameLoop } from '../../../shared/animations/playFrameLoop';
import { playVisibilityLoop } from '../../../shared/animations/playVisibilityLoop';
import { getAnimationDuration } from '../../../shared/settings/gameSettings';
import {
  enableGlobalClickSound,
  loadGlobalClickSound,
} from '../../../shared/sound/clickFeedback';
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { createLayoutImage } from '../../../shared/images/createLayoutImage';
import { enableClick } from '../../../shared/interactions/click';
import {
  alignHoverShadow,
  enableHoverShadowGroup,
} from '../../../shared/interactions/hover';
import { transitionWithFade } from '../../../shared/navigation/transitionWithFade';
import { getActTexts } from '../texts';
import { screen4Assets } from './assets';
import { screen4Layout } from './layout';

const textureKeys = {
  background0: 'act0-screen4-background-0',
  background1: 'act0-screen4-background-1',
  ones: 'act0-screen4-ones',
  player: 'act0-screen4-player',
  balloonTop: 'act0-screen4-balloon-top',
  balloonTopHover: 'act0-screen4-balloon-top-hover',
  balloonBottom: 'act0-screen4-balloon-bottom',
  balloonBottomHover: 'act0-screen4-balloon-bottom-hover',
  boom0: 'act0-screen4-boom-0',
  boom1: 'act0-screen4-boom-1',
  overRed: 'act0-screen4-over-red',
  player0: 'act0-screen4-player-0',
  player1: 'act0-screen4-player-1',
} as const;

export class Screen4Scene extends Phaser.Scene {
  private player: Phaser.GameObjects.Image | undefined;
  private balloonTop: Phaser.GameObjects.Image | undefined;
  private balloonTopHover: Phaser.GameObjects.Image | undefined;
  private balloonBottom: Phaser.GameObjects.Image | undefined;
  private balloonBottomHover: Phaser.GameObjects.Image | undefined;
  private deflationEvent: Phaser.Time.TimerEvent | undefined;
  private dialogBox: NormalDialogController;
  private balloonScale: number = screen4Layout.balloonTop.scale;
  private isExploding: boolean = false;

  constructor() {
    super('act-0-screen-4');
    this.dialogBox = new NormalDialogController(this);
  }

  preload(): void {
    loadGlobalClickSound(this);
    this.load.image(textureKeys.background0, act0Background[0]);
    this.load.image(textureKeys.background1, act0Background[1]);
    this.load.image(textureKeys.ones, screen4Assets.ones);
    this.load.image(textureKeys.player, screen4Assets.player);
    this.load.image(textureKeys.balloonTop, screen4Assets.balloonTop);
    this.load.image(textureKeys.balloonTopHover, screen4Assets.balloonTopHover);
    this.load.image(textureKeys.balloonBottom, screen4Assets.balloonBottom);
    this.load.image(textureKeys.balloonBottomHover, screen4Assets.balloonBottomHover);
    this.load.image(textureKeys.boom0, screen4Assets.boom0);
    this.load.image(textureKeys.boom1, screen4Assets.boom1);
    this.load.image(textureKeys.overRed, screen4Assets.overRed);
    this.load.image(textureKeys.player0, screen4Assets.player0);
    this.load.image(textureKeys.player1, screen4Assets.player1);
  }

  create(): void {
    enableGlobalClickSound(this);
    this.createBackground();
    this.createPlayer();
    this.createBalloon();
    this.dialogBox.blockInput();
    this.time.delayedCall(1000, this.createStartDialog, [], this);
  }

  private createBackground(): void {
    const background = createLayoutImage(
      this,
      textureKeys.background0,
      screen4Layout.background,
    );
    playFrameLoop(background, [textureKeys.background0, textureKeys.background1], 500);
    createLayoutImage(this, textureKeys.ones, screen4Layout.ones);
  }

  private createPlayer(): void {
    this.player = createLayoutImage(this, textureKeys.player, screen4Layout.player);
  }

  private createBalloon(): void {
    this.balloonBottomHover = createLayoutImage(
      this,
      textureKeys.balloonBottomHover,
      screen4Layout.balloonBottom,
    );
    this.balloonBottomHover.setVisible(false);
    this.balloonBottom = createLayoutImage(
      this,
      textureKeys.balloonBottom,
      screen4Layout.balloonBottom,
    );
    this.balloonTopHover = createLayoutImage(
      this,
      textureKeys.balloonTopHover,
      screen4Layout.balloonTop,
    );
    this.balloonTopHover.setVisible(false);
    this.balloonTop = createLayoutImage(
      this,
      textureKeys.balloonTop,
      screen4Layout.balloonTop,
    );
  }

  private createStartDialog(): void {
    this.dialogBox.showMessages(
      100,
      780,
      1720,
      220,
      getActTexts().screen4.intro,
      this.startBalloonTutorial,
      this,
    );
  }

  private startBalloonTutorial(): void {
    if (
      this.balloonTop === undefined ||
      this.balloonTopHover === undefined ||
      this.balloonBottom === undefined ||
      this.balloonBottomHover === undefined
    ) {
      return;
    }

    enableHoverShadowGroup(
      this,
      [this.balloonTop, this.balloonBottom],
      [this.balloonTopHover, this.balloonBottomHover],
      { color: 0x8b0000 },
    );
    enableClick(this.balloonTop, this.inflateBalloon, this);
    enableClick(this.balloonBottom, this.inflateBalloon, this);

    this.deflationEvent = this.time.addEvent({
      delay: 100,
      loop: true,
      callback: this.deflateBalloon,
      callbackScope: this,
    });
  }

  private deflateBalloon(): void {
    this.balloonScale -= 0.01;
    this.updateBalloonScale();

    if (this.balloonScale <= 0) {
      this.explodeBalloon();
    }
  }

  private inflateBalloon(): void {
    if (this.isExploding) {
      return;
    }

    this.balloonScale += 0.1;
    this.updateBalloonScale();

    if (this.balloonScale >= 3) {
      this.explodeBalloon();
    }
  }

  private updateBalloonScale(): void {
    if (this.balloonTop !== undefined) {
      this.balloonTop.setScale(this.balloonScale);
    }

    if (
      this.balloonTop !== undefined &&
      this.balloonTopHover !== undefined
    ) {
      alignHoverShadow(this.balloonTop, this.balloonTopHover);
    }
  }

  private explodeBalloon(): void {
    if (this.isExploding) {
      return;
    }

    this.isExploding = true;
    this.stopDeflation();
    this.disableBalloonInteractions();
    this.destroyBalloonObjects();
    this.dialogBox.blockInput();
    this.playExplosion();
  }

  private stopDeflation(): void {
    if (this.deflationEvent === undefined) {
      return;
    }

    this.deflationEvent.remove(false);
    this.deflationEvent = undefined;
  }

  private disableBalloonInteractions(): void {
    if (this.balloonTop !== undefined) {
      this.balloonTop.disableInteractive();
    }

    if (this.balloonBottom !== undefined) {
      this.balloonBottom.disableInteractive();
    }
  }

  private destroyBalloonObjects(): void {
    if (this.balloonTopHover !== undefined) {
      this.tweens.killTweensOf(this.balloonTopHover);
      this.balloonTopHover.destroy();
      this.balloonTopHover = undefined;
    }

    if (this.balloonBottomHover !== undefined) {
      this.tweens.killTweensOf(this.balloonBottomHover);
      this.balloonBottomHover.destroy();
      this.balloonBottomHover = undefined;
    }

    if (this.balloonTop !== undefined) {
      this.balloonTop.destroy();
      this.balloonTop = undefined;
    }

    if (this.balloonBottom !== undefined) {
      this.balloonBottom.destroy();
      this.balloonBottom = undefined;
    }
  }

  private playExplosion(): void {
    const boom0 = createLayoutImage(this, textureKeys.boom0, screen4Layout.boom0);
    const boom1 = createLayoutImage(this, textureKeys.boom1, screen4Layout.boom1);

    boom0.setDepth(50);
    boom1.setDepth(51);
    boom0.setAlpha(0);
    boom1.setVisible(false);

    this.cameras.main.flash(80, 255, 255, 255);
    this.cameras.main.shake(180, 0.01);
    this.tweens.add({
      targets: boom0,
      alpha: 1,
      duration: getAnimationDuration(50),
      ease: 'Linear',
    });
    this.time.delayedCall(90, this.showSecondExplosionFrame, [boom0, boom1], this);
    this.time.delayedCall(220, this.showOverRed, [boom0, boom1], this);
  }

  private showSecondExplosionFrame(
    boom0: Phaser.GameObjects.Image,
    boom1: Phaser.GameObjects.Image,
  ): void {
    boom0.setVisible(false);
    boom1.setVisible(true);
  }

  private showOverRed(
    boom0: Phaser.GameObjects.Image,
    boom1: Phaser.GameObjects.Image,
  ): void {
    boom0.destroy();
    boom1.destroy();

    const overRed = createLayoutImage(this, textureKeys.overRed, screen4Layout.overRed);
    overRed.setDepth(20);
    overRed.setAlpha(0);

    this.tweens.add({
      targets: overRed,
      alpha: 1,
      duration: getAnimationDuration(180),
      ease: 'Sine.easeIn',
    });
    this.time.delayedCall(750, this.showLossAftermath, [], this);
  }

  private showLossAftermath(): void {
    if (this.player !== undefined) {
      this.player.destroy();
      this.player = undefined;
    }

    const player0 = createLayoutImage(this, textureKeys.player0, screen4Layout.player0);
    const player1 = createLayoutImage(this, textureKeys.player1, screen4Layout.player1);

    player0.setDepth(30);
    player1.setDepth(30);
    playVisibilityLoop(this, [player0, player1], 4);
    this.time.delayedCall(500, this.createLossDialog, [], this);
  }

  private createLossDialog(): void {
    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      getActTexts().screen4.loss,
      this.navigateToAct1Screen1,
      this,
    );
  }

  private navigateToAct1Screen1(): void {
    transitionWithFade(this, 'act-1-screen-1');
  }
}

import Phaser from 'phaser';
import { act0Background } from '../background';
import { playFrameLoop } from '../../../shared/animations/playFrameLoop';
import { getAnimationDuration } from '../../../shared/settings/gameSettings';
import {
  enableGlobalClickSound,
  loadGlobalClickSound,
} from '../../../shared/sound/clickFeedback';
import { createLayoutImage } from '../../../shared/images/createLayoutImage';
import {
  DEFAULT_HOVER_PADDING,
  enableHoverShadowGroup,
} from '../../../shared/interactions/hover';
import { transitionWithFade } from '../../../shared/navigation/transitionWithFade';
import { screen2Assets } from './assets';
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { getActTexts } from '../texts';
import { screen2Layout } from './layout';

export const textureKeys = {
  background: 'act0-screen2-background-0',
  background1: 'act0-screen2-background-1',
  balloonTop: 'act0-screen2-balloon-top',
  balloonTopHover: 'act0-screen2-balloon-top-hover',
  balloonBottom: 'act0-screen2-balloon-bottom',
  balloonBottomHover: 'act0-screen2-balloon-bottom-hover',
  one1: 'act0-screen2-one-1',
  playerStart: 'act0-screen2-player-start',
  playerEnd: 'act0-screen2-player-end',
  river0: 'act0-screen2-river-0',
  river1: 'act0-screen2-river-1',
} as const;

export class Screen2Scene extends Phaser.Scene {
  private background: Phaser.GameObjects.Image | undefined;
  private river: Phaser.GameObjects.Image | undefined;
  private player: Phaser.GameObjects.Image | undefined;
  private balloonTop: Phaser.GameObjects.Image | undefined;
  private balloonTopHover: Phaser.GameObjects.Image | undefined;
  private balloonBottom: Phaser.GameObjects.Image | undefined;
  private balloonBottomHover: Phaser.GameObjects.Image | undefined;
  private balloonFlightGroup: Phaser.GameObjects.Container | undefined;
  private isBalloonGrowing: boolean = false;
  private isBalloonFull: boolean = false;
  private flightMoveX: number = 0;
  private flightMoveY: number = 0;
  private dialogBox: NormalDialogController;

  private readonly flightDuration: number = 3500;
  private readonly balloonHoldDuration: number = 2000;
  private readonly balloonReturnDuration: number = 150;

  constructor() {
    super('act-0-screen-2');
    this.dialogBox = new NormalDialogController(this);
  }

  preload(): void {
    loadGlobalClickSound(this);
    this.load.image(textureKeys.background, act0Background[0]);
    this.load.image(textureKeys.background1, act0Background[1]);
    this.load.image(textureKeys.river0, screen2Assets.river0);
    this.load.image(textureKeys.river1, screen2Assets.river1);
    this.load.image(textureKeys.playerStart, screen2Assets.playerStart);
    this.load.image(textureKeys.playerEnd, screen2Assets.playerEnd);
    this.load.image(textureKeys.balloonTop, screen2Assets.balloonTop);
    this.load.image(textureKeys.balloonBottom, screen2Assets.balloonBottom);
    this.load.image(textureKeys.one1, screen2Assets.one1);
    // hover
    this.load.image(textureKeys.balloonTopHover, screen2Assets.balloonTopHover);
    this.load.image(textureKeys.balloonBottomHover, screen2Assets.balloonBottomHover);
  }

  create(): void {
    enableGlobalClickSound(this);
    this.createAnimatedBackground();
    this.createPlayer();
    this.createBalloonObjects();
    this.createOnes();
    this.dialogBox.blockInput();
    this.time.delayedCall(1000, this.createDialogStart, [], this);
  }

  private createDialogStart(): void {
    this.dialogBox.showMessages(
      100,
      780,
      1720,
      220,
      getActTexts().screen2.intro,
    );
  }

  private createOnes(): void {
    createLayoutImage(this, textureKeys.one1, screen2Layout.one1);
  }

  // rivers and background are animated in a loop
  private createAnimatedBackground(): void {
    this.background = createLayoutImage(this, textureKeys.background, screen2Layout.background);
    this.river = createLayoutImage(this, textureKeys.river0, screen2Layout.river0);
    playFrameLoop(this.background, [textureKeys.background, textureKeys.background1], 500);
    playFrameLoop(this.river, [textureKeys.river0, textureKeys.river1], 500);
  }

  private createPlayer(): void {
    this.player = createLayoutImage(this, textureKeys.playerStart, screen2Layout.playerStart);
  }

  private createBalloonObjects(): void {
    this.balloonBottomHover = createLayoutImage(
      this,
      textureKeys.balloonBottomHover,
      screen2Layout.balloonBottom,
    );
    this.balloonBottomHover.setVisible(false);

    this.balloonBottom = createLayoutImage(
      this,
      textureKeys.balloonBottom,
      screen2Layout.balloonBottom,
    );

    this.balloonTopHover = createLayoutImage(
      this,
      textureKeys.balloonTopHover,
      screen2Layout.balloonTop,
    );
    this.balloonTopHover.setVisible(false);

    this.balloonTop = createLayoutImage(
      this,
      textureKeys.balloonTop,
      screen2Layout.balloonTop,
    );

    enableHoverShadowGroup(
      this,
      [this.balloonTop, this.balloonBottom],
      [this.balloonTopHover, this.balloonBottomHover],
      { color: 0x8b0000 },
    );
    this.enableBalloonHold();
  }

  private enableBalloonHold(): void {
    if (this.balloonTop === undefined || this.balloonBottom === undefined) {
      return;
    }

    this.balloonTop.setInteractive({ pixelPerfect: true, alphaTolerance: 1, useHandCursor: true });
    this.balloonBottom.setInteractive({ pixelPerfect: true, alphaTolerance: 1, useHandCursor: true });
    this.balloonTop.on('pointerdown', this.startBalloonHold, this);
    this.balloonBottom.on('pointerdown', this.startBalloonHold, this);
    this.balloonTop.on('pointerup', this.cancelBalloonHold, this);
    this.balloonBottom.on('pointerup', this.cancelBalloonHold, this);
    this.balloonTop.on('pointerout', this.cancelBalloonHold, this);
    this.balloonBottom.on('pointerout', this.cancelBalloonHold, this);
  }

  private startBalloonHold(): void {
    if (
      this.balloonTop === undefined ||
      this.isBalloonGrowing ||
      this.isBalloonFull
    ) {
      return;
    }

    this.isBalloonGrowing = true;
    this.tweens.killTweensOf(this.balloonTop);

    this.tweens.add({
      targets: this.balloonTop,
      scaleX: screen2Layout.balloonTop.fullScale,
      scaleY: screen2Layout.balloonTop.fullScale,
      duration: this.balloonHoldDuration,
      ease: 'Linear',
      onComplete: this.finishBalloonGrowth,
      callbackScope: this,
    });

    this.growBalloonTopHover();
  }

  private growBalloonTopHover(): void {
    if (this.balloonTop === undefined || this.balloonTopHover === undefined) {
      return;
    }

    const fullScale = screen2Layout.balloonTop.fullScale;
    const hoverX = this.balloonTop.x + (
      DEFAULT_HOVER_PADDING * fullScale * (this.balloonTop.originX * 2 - 1)
    );
    const hoverY = this.balloonTop.y + (
      DEFAULT_HOVER_PADDING * fullScale * (this.balloonTop.originY * 2 - 1)
    );

    this.tweens.killTweensOf(this.balloonTopHover);
    this.tweens.add({
      targets: this.balloonTopHover,
      x: hoverX,
      y: hoverY,
      scaleX: fullScale,
      scaleY: fullScale,
      duration: this.balloonHoldDuration,
      ease: 'Linear',
    });
  }

  private cancelBalloonHold(): void {
    if (
      this.balloonTop === undefined ||
      !this.isBalloonGrowing ||
      this.isBalloonFull
    ) {
      return;
    }

    this.isBalloonGrowing = false;
    this.tweens.killTweensOf(this.balloonTop);

    this.tweens.add({
      targets: this.balloonTop,
      scaleX: screen2Layout.balloonTop.scale,
      scaleY: screen2Layout.balloonTop.scale,
      duration: this.balloonReturnDuration,
      ease: 'Sine.easeOut',
    });

    this.returnBalloonTopHover();
  }

  private returnBalloonTopHover(): void {
    if (this.balloonTop === undefined || this.balloonTopHover === undefined) {
      return;
    }

    const normalScale = screen2Layout.balloonTop.scale;
    const hoverX = this.balloonTop.x + (
      DEFAULT_HOVER_PADDING * normalScale * (this.balloonTop.originX * 2 - 1)
    );
    const hoverY = this.balloonTop.y + (
      DEFAULT_HOVER_PADDING * normalScale * (this.balloonTop.originY * 2 - 1)
    );

    this.tweens.killTweensOf(this.balloonTopHover);
    this.tweens.add({
      targets: this.balloonTopHover,
      x: hoverX,
      y: hoverY,
      scaleX: normalScale,
      scaleY: normalScale,
      duration: this.balloonReturnDuration,
      ease: 'Sine.easeOut',
    });
  }

  private hideBalloonHoverShadows(): void {
    if (this.balloonTopHover !== undefined) {
      this.tweens.killTweensOf(this.balloonTopHover);
      this.balloonTopHover.setAlpha(0);
      this.balloonTopHover.setVisible(false);
    }

    if (this.balloonBottomHover !== undefined) {
      this.tweens.killTweensOf(this.balloonBottomHover);
      this.balloonBottomHover.setAlpha(0);
      this.balloonBottomHover.setVisible(false);
    }
  }

  private finishBalloonGrowth(): void {
    if (
      this.player === undefined ||
      this.balloonTop === undefined ||
      this.balloonBottom === undefined
    ) {
      return;
    }

    this.isBalloonGrowing = false;
    this.isBalloonFull = true;
    this.balloonTop.disableInteractive();
    this.balloonBottom.disableInteractive();
    this.hideBalloonHoverShadows();

    this.player.setTexture(textureKeys.playerEnd);
    this.player.setPosition(screen2Layout.playerEnd.x, screen2Layout.playerEnd.y);
    this.player.setOrigin(screen2Layout.playerEnd.origin);
    this.player.setScale(screen2Layout.playerEnd.scale);

    this.flyAway();
  }

  private flyAway(): void {
    if (
      this.player === undefined ||
      this.balloonTop === undefined ||
      this.balloonBottom === undefined
    ) {
      return;
    }

    this.flightMoveX = screen2Layout.balloonFlight.x - this.player.x;
    this.flightMoveY = screen2Layout.balloonFlight.y - this.player.y;
    this.balloonFlightGroup = this.add.container(0, 0, [
      this.player,
      this.balloonTop,
      this.balloonBottom,
    ]);

    this.tweens.addCounter({
      from: 0,
      to: 1,
      duration: getAnimationDuration(this.flightDuration),
      ease: 'Linear',
      onUpdate: this.updateParabolicFlight,
      onComplete: this.finishFlight,
      callbackScope: this,
    });
  }

  private finishFlight(): void {
    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      getActTexts().screen2.arrival,
      this.createNavigateDialog,
      this,
    );
  }

  private updateParabolicFlight(tween: Phaser.Tweens.Tween): void {
    if (this.balloonFlightGroup === undefined) {
      return;
    }

    const progress = tween.getValue() ?? 0;
    const upwardArc = screen2Layout.balloonFlight.arcHeight * 4 * progress * (1 - progress);
    const x = this.flightMoveX * progress;
    const y = this.flightMoveY * progress - upwardArc;

    this.balloonFlightGroup.setPosition(x, y);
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
    transitionWithFade(this, 'act-0-screen-3');
  }

}

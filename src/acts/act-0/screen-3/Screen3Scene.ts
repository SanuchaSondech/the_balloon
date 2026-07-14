import Phaser from 'phaser';
import { act0Background } from '../background';
import { moveAlongParabola } from '../../../shared/animations/moveAlongParabola';
import { playFrameLoop } from '../../../shared/animations/playFrameLoop';
import {
  enableGlobalClickSound,
  loadGlobalClickSound,
} from '../../../shared/sound/clickFeedback';
import {
  createLayoutImage,
  type ImageLayout,
} from '../../../shared/images/createLayoutImage';
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { enableDrag } from '../../../shared/interactions/drag';
import { enableHoverShadow } from '../../../shared/interactions/hover';
import { transitionWithFade } from '../../../shared/navigation/transitionWithFade';
import { getActTexts } from '../texts';
import { screen3Assets } from './assets';
import { screen3Layout } from './layout';

const GAME_WIDTH = 1920;
const GAME_HEIGHT = 1080;

const textureKeys = {
  background0: 'act0-screen3-background-0',
  background1: 'act0-screen3-background-1',
  cliff: 'act0-screen3-cliff',
  player: 'act0-screen3-player',
  balloon1: 'act0-screen3-balloon-1',
  balloon1Hover: 'act0-screen3-balloon-1-hover',
  balloon2: 'act0-screen3-balloon-2',
  balloon2Hover: 'act0-screen3-balloon-2-hover',
  balloon3: 'act0-screen3-balloon-3',
  balloon3Hover: 'act0-screen3-balloon-3-hover',
  balloon4: 'act0-screen3-balloon-4',
  balloon4Hover: 'act0-screen3-balloon-4-hover',
  balloon5: 'act0-screen3-balloon-5',
  balloon5Hover: 'act0-screen3-balloon-5-hover',
} as const;

type BalloonLayout = ImageLayout & {
  attachX: number;
  attachY: number;
};

type DraggableBalloon = {
  image: Phaser.GameObjects.Image;
  hover: Phaser.GameObjects.Image;
  attachX: number;
  attachY: number;
};

export class Screen3Scene extends Phaser.Scene {
  private player: Phaser.GameObjects.Image | undefined;
  private readonly balloons: DraggableBalloon[] = [];
  private readonly attachedBalloons: Phaser.GameObjects.Image[] = [];
  private readonly playerDropZone = new Phaser.Geom.Polygon([
    ...screen3Layout.playerDropZone,
  ]);
  private isFlyingToCliff: boolean = false;
  private dialogBox: NormalDialogController;

  constructor() {
    super('act-0-screen-3');
    this.dialogBox = new NormalDialogController(this);
  }

  preload(): void {
    loadGlobalClickSound(this);
    this.load.image(textureKeys.background0, act0Background[0]);
    this.load.image(textureKeys.background1, act0Background[1]);
    this.load.image(textureKeys.cliff, screen3Assets.cliff);
    this.load.image(textureKeys.player, screen3Assets.player);
    this.load.image(textureKeys.balloon1, screen3Assets.balloon1);
    this.load.image(textureKeys.balloon1Hover, screen3Assets.balloon1Hover);
    this.load.image(textureKeys.balloon2, screen3Assets.balloon2);
    this.load.image(textureKeys.balloon2Hover, screen3Assets.balloon2Hover);
    this.load.image(textureKeys.balloon3, screen3Assets.balloon3);
    this.load.image(textureKeys.balloon3Hover, screen3Assets.balloon3Hover);
    this.load.image(textureKeys.balloon4, screen3Assets.balloon4);
    this.load.image(textureKeys.balloon4Hover, screen3Assets.balloon4Hover);
    this.load.image(textureKeys.balloon5, screen3Assets.balloon5);
    this.load.image(textureKeys.balloon5Hover, screen3Assets.balloon5Hover);
  }

  create(): void {
    enableGlobalClickSound(this);
    this.createBackground();
    this.createCliff();
    this.createPlayer();
    this.createBalloons();
    this.input.on('dragend', this.handleBalloonDragEnd, this);
    this.dialogBox.blockInput();
    this.time.delayedCall(1000, this.createStartDialog, [], this);
  }

  private createStartDialog(): void {
    this.dialogBox.showMessages(
      100,
      780,
      1720,
      220,
      getActTexts().screen3.intro,
    );
  }

  private createBackground(): void {
    const background = createLayoutImage(
      this,
      textureKeys.background0,
      screen3Layout.background,
    );
    playFrameLoop(background, [textureKeys.background0, textureKeys.background1], 500);
  }

  private createCliff(): void {
    createLayoutImage(this, textureKeys.cliff, screen3Layout.cliff);
  }

  private createPlayer(): void {
    this.player = createLayoutImage(this, textureKeys.player, screen3Layout.player);
  }

  private createBalloons(): void {
    this.createDraggableBalloon(
      textureKeys.balloon1,
      textureKeys.balloon1Hover,
      screen3Layout.balloon1,
    );
    this.createDraggableBalloon(
      textureKeys.balloon2,
      textureKeys.balloon2Hover,
      screen3Layout.balloon2,
    );
    this.createDraggableBalloon(
      textureKeys.balloon3,
      textureKeys.balloon3Hover,
      screen3Layout.balloon3,
    );
    this.createDraggableBalloon(
      textureKeys.balloon4,
      textureKeys.balloon4Hover,
      screen3Layout.balloon4,
    );
    this.createDraggableBalloon(
      textureKeys.balloon5,
      textureKeys.balloon5Hover,
      screen3Layout.balloon5,
    );
  }

  private createDraggableBalloon(
    textureKey: string,
    hoverTextureKey: string,
    layout: BalloonLayout,
  ): void {
    const hover = createLayoutImage(this, hoverTextureKey, layout);

    const balloon = createLayoutImage(this, textureKey, layout);

    enableDrag(this, balloon, { width: GAME_WIDTH, height: GAME_HEIGHT });
    enableHoverShadow(this, balloon, hover, { color: 0x8b0000 });

    this.balloons.push({
      image: balloon,
      hover,
      attachX: layout.attachX,
      attachY: layout.attachY,
    });
  }

  private handleBalloonDragEnd(
    _pointer: Phaser.Input.Pointer,
    gameObject: Phaser.GameObjects.GameObject,
  ): void {
    if (!(gameObject instanceof Phaser.GameObjects.Image)) {
      return;
    }

    const balloon = this.findBalloon(gameObject);

    if (balloon === undefined || !this.isBalloonOverPlayer(balloon.image)) {
      return;
    }

    this.attachBalloon(balloon);
  }

  private findBalloon(
    gameObject: Phaser.GameObjects.Image,
  ): DraggableBalloon | undefined {
    for (const balloon of this.balloons) {
      if (balloon.image === gameObject) {
        return balloon;
      }
    }

    return undefined;
  }

  private isBalloonOverPlayer(balloon: Phaser.GameObjects.Image): boolean {
    const balloonBottomCenterX = balloon.x + balloon.displayWidth / 2;
    const balloonBottomCenterY = balloon.y + balloon.displayHeight;

    return Phaser.Geom.Polygon.Contains(
      this.playerDropZone,
      balloonBottomCenterX,
      balloonBottomCenterY,
    );
  }

  private attachBalloon(balloon: DraggableBalloon): void {
    this.input.setDraggable(balloon.image, false);
    balloon.image.disableInteractive();
    this.tweens.killTweensOf(balloon.hover);
    balloon.hover.destroy();
    balloon.image.setPosition(balloon.attachX, balloon.attachY);
    this.attachedBalloons.push(balloon.image);

    if (this.attachedBalloons.length === this.balloons.length) {
      this.time.delayedCall(500, this.flyPlayerToCliff, [], this);
    }
  }

  private flyPlayerToCliff(): void {
    if (this.player === undefined || this.isFlyingToCliff) {
      return;
    }

    this.isFlyingToCliff = true;
    const flightGroup = this.add.container(0, 0, [
      this.player,
      ...this.attachedBalloons,
    ]);

    const landing = screen3Layout.playerLanding;
    const groupLandingX = landing.x - this.player.x * landing.scale;
    const groupLandingY = landing.y - this.player.y * landing.scale;

    const flightTween = moveAlongParabola(this, flightGroup, {
      x: groupLandingX,
      y: groupLandingY,
      scale: landing.scale,
      arcHeight: landing.arcHeight,
      duration: 3000,
    });
    flightTween.once('complete', this.createLandingDialog, this);
  }

  private createLandingDialog(): void {
    this.dialogBox.show(
      100,
      780,
      1720,
      220,
      getActTexts().screen3.arrival,
      this.createNavigateDialog,
      this,
    );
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
    transitionWithFade(this, 'act-0-screen-4');
  }
}

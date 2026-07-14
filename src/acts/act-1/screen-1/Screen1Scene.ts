import Phaser from 'phaser';
import {
  NormalChoiceDialogController,
  type NormalChoiceOption,
} from '../../../shared/dialogs/normalChoice';
import { NormalDialogController } from '../../../shared/dialogs/normal';
import { playFrameLoop } from '../../../shared/animations/playFrameLoop';
import { createLayoutImage } from '../../../shared/images/createLayoutImage';
import { enableClick } from '../../../shared/interactions/click';
import { enableHoverShadow } from '../../../shared/interactions/hover';
import { transitionWithFade } from '../../../shared/navigation/transitionWithFade';
import {
  enableGlobalClickSound,
  loadGlobalClickSound,
} from '../../../shared/sound/clickFeedback';
import {
  getAnimationDuration,
  getGameSettings,
} from '../../../shared/settings/gameSettings';
import { getActTexts } from '../texts';
import { act1Background } from '../background';
import { screen1Assets } from './assets';
import { layout } from './layout';

const BACKGROUND_FRAME_DELAY = 500;
const CLOCK_EFFECT_DELAY = 500;
const PLAYER_FRAME_DELAY = 500;
const INITIAL_DIALOG_DELAY = 1000;
const SLEEP_OVERLAY_DURATION = 2000;
const SCENE_FADE_DURATION = 500;
const ENDING_DIALOG_DELAY = 1000;

const DIALOG_X = 100;
const DIALOG_Y = 780;
const DIALOG_WIDTH = 1720;
const DIALOG_HEIGHT = 220;

const textureKeys = {
  background0: 'act1-screen1-background-0',
  background1: 'act1-screen1-background-1',
  clock: 'act1-screen1-clock',
  effect: 'act1-screen1-effect',
  ending: 'act1-screen1-ending',
  pillow: 'act1-screen1-pillow',
  player: 'act1-screen1-player',
  player0: 'act1-screen1-player-0',
  player1: 'act1-screen1-player-1',
  door: 'act1-screen1-door',
  doorHover: 'act1-screen1-door-hover',
} as const;

export class Screen1Scene extends Phaser.Scene {
  private clock: Phaser.GameObjects.Image | undefined;
  private effect: Phaser.GameObjects.Image | undefined;
  private ending: Phaser.GameObjects.Image | undefined;
  private pillow: Phaser.GameObjects.Image | undefined;
  private player0: Phaser.GameObjects.Image | undefined;
  private player1: Phaser.GameObjects.Image | undefined;
  private player: Phaser.GameObjects.Image | undefined;
  private door: Phaser.GameObjects.Image | undefined;
  private doorHover: Phaser.GameObjects.Image | undefined;

  private dialogBox: NormalDialogController;
  private choiceDialog: NormalChoiceDialogController;
  private clockAnimationTimer: Phaser.Time.TimerEvent | undefined;
  private playerAnimationTimer: Phaser.Time.TimerEvent | undefined;
  private sleepOverlayTimer: Phaser.Time.TimerEvent | undefined;
  private sleepOverlayInput: Phaser.GameObjects.Zone | undefined;
  private playerFrameIndex: number = 0;
  private isSleepOverlayFinished: boolean = false;
  private sleepOverlayPreviousInputTopOnly: boolean = true;

  constructor() {
    super('act-1-screen-1');
    this.dialogBox = new NormalDialogController(this);
    this.choiceDialog = new NormalChoiceDialogController(this);
  }

  preload(): void {
    loadGlobalClickSound(this);
    this.load.image(textureKeys.background0, act1Background[0]);
    this.load.image(textureKeys.background1, act1Background[1]);
    this.load.image(textureKeys.clock, screen1Assets.clock);
    this.load.image(textureKeys.effect, screen1Assets.effect);
    this.load.image(textureKeys.ending, screen1Assets.ending);
    this.load.image(textureKeys.pillow, screen1Assets.pillow);
    this.load.image(textureKeys.player, screen1Assets.player);
    this.load.image(textureKeys.player0, screen1Assets.player0);
    this.load.image(textureKeys.player1, screen1Assets.player1);
    this.load.image(textureKeys.door, screen1Assets.door);
    this.load.image(textureKeys.doorHover, screen1Assets.doorHover);
  }

  create(): void {
    this.input.enabled = true;
    enableGlobalClickSound(this);
    this.resetRuntimeState();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.cleanUpRuntime, this);
    this.createBackground();
    this.createClock();
    this.dialogBox.blockInput();
    this.time.delayedCall(INITIAL_DIALOG_DELAY, this.createTimeDialog, [], this);
  }

  private resetRuntimeState(): void {
    this.clock = undefined;
    this.effect = undefined;
    this.ending = undefined;
    this.pillow = undefined;
    this.player0 = undefined;
    this.player1 = undefined;
    this.player = undefined;
    this.door = undefined;
    this.doorHover = undefined;
    this.clockAnimationTimer = undefined;
    this.playerAnimationTimer = undefined;
    this.sleepOverlayTimer = undefined;
    this.sleepOverlayInput = undefined;
    this.playerFrameIndex = 0;
    this.isSleepOverlayFinished = false;
    this.sleepOverlayPreviousInputTopOnly = true;
  }

  private createBackground(): void {
    const background = createLayoutImage(
      this,
      textureKeys.background0,
      layout.background,
    );
    playFrameLoop(
      background,
      [textureKeys.background0, textureKeys.background1],
      BACKGROUND_FRAME_DELAY,
    );
  }

  private createClock(): void {
    this.clock = createLayoutImage(this, textureKeys.clock, layout.clock);
    this.effect = createLayoutImage(this, textureKeys.effect, layout.effect);
    this.effect.setVisible(false);
    this.effect.setDepth(1);
  }

  private createTimeDialog(): void {
    this.dialogBox.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.time,
      this.startAlarmAnimation,
      this,
    );
  }

  private startAlarmAnimation(): void {
    this.dialogBox.destroy();
    this.stopClockAnimation();

    if (this.clock === undefined || this.effect === undefined) {
      return;
    }

    if (!getGameSettings().animationsEnabled) {
      this.showAlarmDialog();
      return;
    }

    this.clockAnimationTimer = this.time.addEvent({
      delay: CLOCK_EFFECT_DELAY,
      loop: true,
      callback: this.toggleClockEffect,
      callbackScope: this,
    });

    this.time.delayedCall(1000, this.showAlarmDialog, [], this);
  }

  private toggleClockEffect(): void {
    if (this.effect === undefined) {
      return;
    }

    if (!getGameSettings().animationsEnabled) {
      this.effect.setVisible(false);
      this.stopClockAnimation();
      return;
    }

    this.effect.setVisible(!this.effect.visible);
  }

  private showAlarmDialog(): void {
    this.dialogBox.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.alarmHand,
      this.showRestingScene,
      this,
    );
  }

  private stopClockAnimation(): void {
    if (this.clockAnimationTimer === undefined) {
      return;
    }

    this.clockAnimationTimer.remove(false);
    this.clockAnimationTimer = undefined;
  }

  private showRestingScene(): void {
    this.dialogBox.destroy();
    this.stopClockAnimation();

    if (this.effect !== undefined) {
      this.effect.setVisible(false);
    }

    this.fadeOutImages(
      [this.clock, this.effect],
      this.createRestingScene,
    );
  }

  private createRestingScene(): void {
    this.destroyAlarmObjects();

    this.pillow = createLayoutImage(this, textureKeys.pillow, layout.pillow);
    this.player0 = createLayoutImage(this, textureKeys.player0, layout.player0);
    this.player1 = createLayoutImage(this, textureKeys.player1, layout.player1);
    this.pillow.setAlpha(0);
    this.player0.setAlpha(0);
    this.player1.setAlpha(0);
    this.player1.setVisible(false);
    this.startPlayerAnimation();

    this.fadeInImages(
      [this.pillow, this.player0, this.player1],
      this.showRestingDialog,
    );
  }

  private showRestingDialog(): void {
    this.dialogBox.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.tired,
      this.showChoiceDialog,
      this,
    );
  }

  private startPlayerAnimation(): void {
    this.stopPlayerAnimation();
    this.playerFrameIndex = 0;

    if (!getGameSettings().animationsEnabled) {
      this.showNextPlayerFrame();
      return;
    }

    this.playerAnimationTimer = this.time.addEvent({
      delay: PLAYER_FRAME_DELAY,
      loop: true,
      callback: this.showNextPlayerFrame,
      callbackScope: this,
    });
  }

  private showNextPlayerFrame(): void {
    if (this.player0 === undefined || this.player1 === undefined) {
      return;
    }

    if (!getGameSettings().animationsEnabled) {
      this.stopPlayerAnimation();
      this.player0.setVisible(true);
      this.player1.setVisible(false);
      return;
    }

    this.playerFrameIndex += 1;

    if (this.playerFrameIndex > 1) {
      this.playerFrameIndex = 0;
    }

    this.player0.setVisible(this.playerFrameIndex === 0);
    this.player1.setVisible(this.playerFrameIndex === 1);
  }

  private stopPlayerAnimation(): void {
    if (this.playerAnimationTimer === undefined) {
      return;
    }

    this.playerAnimationTimer.remove(false);
    this.playerAnimationTimer = undefined;
  }

  private showChoiceDialog(): void {
    this.dialogBox.destroy();

    const options: NormalChoiceOption[] = [
      {
        label: getActTexts().screen1.sleep,
        onSelect: this.selectSleep,
        callbackScope: this,
      },
      {
        label: getActTexts().screen1.wakeUp,
        onSelect: this.selectWakeUp,
        callbackScope: this,
      },
    ];

    this.choiceDialog.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.choiceQuestion,
      options,
    );
  }

  private selectSleep(): void {
    this.clearSceneExceptBackground();
    this.createSleepOverlay();
  }

  private selectWakeUp(): void {
    this.fadeOutImages(
      [this.pillow, this.player0, this.player1],
      this.createWakeSceneAfterFade,
    );
  }

  private createWakeSceneAfterFade(): void {
    this.destroyRestingObjects();

    this.createWakeScene();
    this.player?.setAlpha(0);
    this.door?.setAlpha(0);

    this.fadeInImages(
      [this.player, this.door],
      this.showWakeDialog,
    );
  }

  private showWakeDialog(): void {
    this.dialogBox.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.missing,
      this.enableDoorInteraction,
      this,
    );
  }

  private clearSceneExceptBackground(): void {
    this.dialogBox.destroy();
    this.choiceDialog.destroy();
    this.stopSleepOverlayTimer();

    this.destroyAlarmObjects();
    this.destroyRestingObjects();
    this.destroyWakeObjects();
    this.destroyImage(this.ending);
    this.ending = undefined;
  }

  private destroyAlarmObjects(): void {
    this.stopClockAnimation();
    this.destroyImage(this.clock);
    this.destroyImage(this.effect);
    this.clock = undefined;
    this.effect = undefined;
  }

  private destroyRestingObjects(): void {
    this.stopPlayerAnimation();
    this.destroyImage(this.pillow);
    this.destroyImage(this.player0);
    this.destroyImage(this.player1);
    this.pillow = undefined;
    this.player0 = undefined;
    this.player1 = undefined;
  }

  private destroyWakeObjects(): void {
    this.destroyImage(this.player);
    this.destroyImage(this.door);
    this.destroyImage(this.doorHover);
    this.player = undefined;
    this.door = undefined;
    this.doorHover = undefined;
  }

  private destroyImage(image: Phaser.GameObjects.Image | undefined): void {
    if (image === undefined || image.scene === undefined) {
      return;
    }

    image.disableInteractive();
    this.tweens.killTweensOf(image);
    image.destroy();
  }

  private fadeOutImages(
    images: readonly (Phaser.GameObjects.Image | undefined)[],
    onComplete: () => void,
  ): void {
    const targets = this.getImageTargets(images);

    if (targets.length === 0) {
      onComplete.call(this);
      return;
    }

    this.tweens.add({
      targets,
      alpha: 0,
      duration: getAnimationDuration(SCENE_FADE_DURATION),
      ease: 'Sine.easeIn',
      onComplete,
      callbackScope: this,
    });
  }

  private fadeInImages(
    images: readonly (Phaser.GameObjects.Image | undefined)[],
    onComplete: () => void,
  ): void {
    const targets = this.getImageTargets(images);

    if (targets.length === 0) {
      onComplete.call(this);
      return;
    }

    this.tweens.add({
      targets,
      alpha: 1,
      duration: getAnimationDuration(SCENE_FADE_DURATION),
      ease: 'Sine.easeOut',
      onComplete,
      callbackScope: this,
    });
  }

  private getImageTargets(
    images: readonly (Phaser.GameObjects.Image | undefined)[],
  ): Phaser.GameObjects.Image[] {
    const targets: Phaser.GameObjects.Image[] = [];

    for (const image of images) {
      if (image !== undefined && image.scene !== undefined) {
        targets.push(image);
      }
    }

    return targets;
  }

  private createSleepOverlay(): void {
    this.isSleepOverlayFinished = false;
    this.sleepOverlayPreviousInputTopOnly = this.input.topOnly;
    this.input.topOnly = true;
    this.sleepOverlayInput = this.add.zone(
      0,
      0,
      this.scale.width,
      this.scale.height,
    );
    this.sleepOverlayInput.setOrigin(0);
    this.sleepOverlayInput.setDepth(10000);
    this.sleepOverlayInput.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, this.scale.width, this.scale.height),
      Phaser.Geom.Rectangle.Contains,
    );
    this.sleepOverlayInput.on('pointerup', this.finishSleepOverlay, this);
    this.sleepOverlayTimer = this.time.delayedCall(
      SLEEP_OVERLAY_DURATION,
      this.finishSleepOverlay,
      [],
      this,
    );

    if (!getGameSettings().animationsEnabled) {
      this.finishSleepOverlay();
    }
  }

  private finishSleepOverlay(): void {
    if (this.isSleepOverlayFinished) {
      return;
    }

    this.isSleepOverlayFinished = true;
    this.stopSleepOverlayTimer();

    if (this.sleepOverlayInput !== undefined) {
      this.sleepOverlayInput.off('pointerup', this.finishSleepOverlay, this);
      this.sleepOverlayInput.disableInteractive();
      this.sleepOverlayInput.destroy();
      this.sleepOverlayInput = undefined;
    }

    this.input.topOnly = this.sleepOverlayPreviousInputTopOnly;

    this.dialogBox.blockInput();
    this.ending = createLayoutImage(this, textureKeys.ending, layout.ending);
    this.ending.setAlpha(0);
    this.fadeInImages([this.ending], this.waitForSleepEndingDialog);
  }

  private waitForSleepEndingDialog(): void {
    this.time.delayedCall(
      ENDING_DIALOG_DELAY,
      this.showSleepEndingDialog,
      [],
      this,
    );
  }

  private showSleepEndingDialog(): void {
    this.dialogBox.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.sleepEnding,
      this.restartAct,
      this,
    );
  }

  private stopSleepOverlayTimer(): void {
    if (this.sleepOverlayTimer === undefined) {
      return;
    }

    this.sleepOverlayTimer.remove(false);
    this.sleepOverlayTimer = undefined;
  }

  private cleanUpRuntime(): void {
    this.stopClockAnimation();
    this.stopPlayerAnimation();
    this.stopSleepOverlayTimer();

    if (
      this.sleepOverlayInput !== undefined
      && this.sleepOverlayInput.scene !== undefined
    ) {
      this.sleepOverlayInput.off('pointerup', this.finishSleepOverlay, this);
      this.sleepOverlayInput.disableInteractive();
      this.sleepOverlayInput.destroy();
      this.input.topOnly = this.sleepOverlayPreviousInputTopOnly;
    }

    this.resetRuntimeState();
  }

  private restartAct(): void {
    transitionWithFade(this, 'act-1-screen-1');
  }

  private createWakeScene(): void {
    this.player = createLayoutImage(this, textureKeys.player, layout.player);
    this.doorHover = createLayoutImage(this, textureKeys.doorHover, layout.doorHover);
    this.doorHover.setVisible(false);
    this.door = createLayoutImage(this, textureKeys.door, layout.door);
  }

  private enableDoorInteraction(): void {
    this.dialogBox.destroy();

    if (this.door === undefined || this.doorHover === undefined) {
      return;
    }

    enableHoverShadow(this, this.door, this.doorHover, { color: 0x8b0000 });
    enableClick(this.door, this.showDoorUnlockedDialog, this);
  }

  private showDoorUnlockedDialog(): void {
    if (this.door !== undefined) {
      this.door.disableInteractive();
    }

    if (this.doorHover !== undefined) {
      this.tweens.killTweensOf(this.doorHover);
      this.doorHover.setVisible(false);
    }

    this.dialogBox.show(
      DIALOG_X,
      DIALOG_Y,
      DIALOG_WIDTH,
      DIALOG_HEIGHT,
      getActTexts().screen1.doorUnlocked,
      this.navigateToScreen2,
      this,
    );
  }

  private navigateToScreen2(): void {
    transitionWithFade(this, 'act-1-screen-2');
  }
}

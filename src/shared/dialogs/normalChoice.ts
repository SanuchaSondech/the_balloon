import Phaser from 'phaser';
import { getAnimationDuration, getGameSettings } from '../settings/gameSettings';

const CORNER_RADIUS = 18;
const TEXT_PADDING = 24;
const TYPEWRITER_DELAY = 50;
const DIALOG_FADE_DURATION = 300;
const DIALOG_INPUT_DEPTH = 10000;
const CHOICE_DEPTH = DIALOG_INPUT_DEPTH + 2;
const CHOICE_WIDTH = 360;
const CHOICE_HEIGHT = 64;
const CHOICE_GAP = 12;

export type NormalChoiceOption = {
  label: string;
  onSelect: () => void;
  callbackScope: object;
};

type ChoiceButton = {
  container: Phaser.GameObjects.Container;
};

type ChoiceDialog = {
  scene: Phaser.Scene;
  container: Phaser.GameObjects.Container;
  inputZone: Phaser.GameObjects.Zone;
  previousInputTopOnly: boolean;
  text: Phaser.GameObjects.Text;
  fullMessage: string;
  typingEvent: Phaser.Time.TimerEvent | undefined;
  buttons: ChoiceButton[];
};

/** กล่องข้อความที่มีปุ่มตัวเลือกเรียงอยู่ด้านขวาเหนือกล่อง */
export class NormalChoiceDialogController {
  private dialog: ChoiceDialog | undefined;
  private shutdownListenerAttached: boolean = false;

  constructor(private readonly scene: Phaser.Scene) {}

  private attachShutdownListener(): void {
    if (this.shutdownListenerAttached || this.scene.events === undefined) {
      return;
    }

    this.scene.events.once(
      Phaser.Scenes.Events.SHUTDOWN,
      this.resetAfterSceneShutdown,
      this,
    );
    this.shutdownListenerAttached = true;
  }

  private resetAfterSceneShutdown(): void {
    if (this.dialog !== undefined) {
      this.scene.input.setTopOnly(this.dialog.previousInputTopOnly);
    }

    this.dialog = undefined;
    this.shutdownListenerAttached = false;
  }

  show(
    x: number,
    y: number,
    width: number,
    height: number,
    paragraph: string,
    options: readonly NormalChoiceOption[],
  ): void {
    this.attachShutdownListener();
    this.destroy();

    if (options.length === 0) {
      return;
    }

    this.dialog = createChoiceDialog(
      this.scene,
      x,
      y,
      width,
      height,
      paragraph,
      options,
      this.selectChoice,
      this,
    );
  }

  update(paragraph: string): void {
    if (this.dialog === undefined) {
      return;
    }

    startTyping(this.dialog, getParagraphText(paragraph));
  }

  destroy(): void {
    if (this.dialog === undefined) {
      return;
    }

    const dialog = this.dialog;
    this.dialog = undefined;
    stopTyping(dialog);
    destroyInputZone(
      this.scene,
      dialog.inputZone,
      dialog.previousInputTopOnly,
    );

    const targets: Phaser.GameObjects.GameObject[] = [
      dialog.container,
    ];

    for (const button of dialog.buttons) {
      targets.push(button.container);
    }

    this.scene.tweens.killTweensOf(targets);
    this.scene.tweens.add({
      targets,
      alpha: 0,
      duration: getAnimationDuration(DIALOG_FADE_DURATION),
      ease: 'Sine.easeIn',
      onComplete: destroyChoiceObjects,
    });
  }

  private selectChoice(option: NormalChoiceOption): void {
    const dialog = this.dialog;

    if (dialog === undefined || dialog.typingEvent !== undefined) {
      return;
    }

    this.destroy();
    option.onSelect.call(option.callbackScope);
  }
}

function createChoiceDialog(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  paragraph: string,
  options: readonly NormalChoiceOption[],
  selectChoice: (option: NormalChoiceOption) => void,
  callbackScope: object,
): ChoiceDialog {
  const message = getParagraphText(paragraph);
  const background = createDialogBackground(scene, width, height);
  const text = createDialogText(scene, width);
  const container = scene.add.container(x, y, [background, text]);
  const previousInputTopOnly = scene.input.topOnly;
  const inputZone = createInputZone(scene);
  const buttons = createChoiceButtons(scene, x, y, width, options, selectChoice, callbackScope);

  container.setScrollFactor(0);
  container.setSize(width, height);
  container.setAlpha(0);
  container.setDepth(DIALOG_INPUT_DEPTH + 1);

  const dialog: ChoiceDialog = {
    scene,
    container,
    inputZone,
    previousInputTopOnly,
    text,
    fullMessage: message,
    typingEvent: undefined,
    buttons,
  };

  function finishChoiceTextWhenClicked(): void {
    if (dialog.typingEvent === undefined) {
      return;
    }

    finishTyping(dialog);
  }

  inputZone.on('pointerup', finishChoiceTextWhenClicked);

  scene.tweens.add({
    targets: [container, ...getButtonContainers(buttons)],
    alpha: 1,
    duration: getAnimationDuration(DIALOG_FADE_DURATION),
    ease: 'Sine.easeOut',
  });

  startTyping(dialog, message);
  return dialog;
}

function createChoiceButtons(
  scene: Phaser.Scene,
  x: number,
  y: number,
  dialogWidth: number,
  options: readonly NormalChoiceOption[],
  selectChoice: (option: NormalChoiceOption) => void,
  callbackScope: object,
): ChoiceButton[] {
  const buttons: ChoiceButton[] = [];
  const firstButtonX = x + dialogWidth - CHOICE_WIDTH;

  for (let index = 0; index < options.length; index += 1) {
    const option = options[index];
    const buttonY = Math.max(
      0,
      y - CHOICE_HEIGHT - CHOICE_GAP - index * (CHOICE_HEIGHT + CHOICE_GAP),
    );
    const button = createChoiceButton(scene, firstButtonX, buttonY, option);

    function handleChoiceClick(): void {
      selectChoice.call(callbackScope, option);
    }

    button.container.on('pointerup', handleChoiceClick);
    button.container.disableInteractive();
    buttons.push(button);
  }

  return buttons;
}

function createChoiceButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  option: NormalChoiceOption,
): ChoiceButton {
  const background = scene.add.graphics();
  background.fillStyle(0x151515, 0.94);
  background.fillRoundedRect(0, 0, CHOICE_WIDTH, CHOICE_HEIGHT, CORNER_RADIUS);
  background.lineStyle(2, 0xc5c8cc, 0.95);
  background.strokeRoundedRect(0, 0, CHOICE_WIDTH, CHOICE_HEIGHT, CORNER_RADIUS);

  const text = scene.add.text(TEXT_PADDING, 17, option.label, {
    fontFamily: 'Arial, sans-serif',
    fontSize: '24px',
    color: '#f2f2f2',
    wordWrap: {
      width: CHOICE_WIDTH - TEXT_PADDING * 2,
    },
  });
  const container = scene.add.container(x, y, [background, text]);

  container.setSize(CHOICE_WIDTH, CHOICE_HEIGHT);
  container.setAlpha(0);
  container.setDepth(CHOICE_DEPTH);
  container.setScrollFactor(0);
  container.setInteractive(
    new Phaser.Geom.Rectangle(0, 0, CHOICE_WIDTH, CHOICE_HEIGHT),
    Phaser.Geom.Rectangle.Contains,
  );

  return { container };
}

function getButtonContainers(buttons: readonly ChoiceButton[]): Phaser.GameObjects.Container[] {
  const containers: Phaser.GameObjects.Container[] = [];

  for (const button of buttons) {
    containers.push(button.container);
  }

  return containers;
}

function createDialogBackground(
  scene: Phaser.Scene,
  width: number,
  height: number,
): Phaser.GameObjects.Graphics {
  const background = scene.add.graphics();

  background.fillStyle(0x000000, 0.78);
  background.fillRoundedRect(0, 0, width, height, CORNER_RADIUS);
  background.lineStyle(2, 0xc5c8cc, 0.95);
  background.strokeRoundedRect(0, 0, width, height, CORNER_RADIUS);
  background.lineStyle(1, 0xffffff, 0.25);
  background.strokeRoundedRect(4, 4, width - 8, height - 8, CORNER_RADIUS - 4);

  return background;
}

function createDialogText(
  scene: Phaser.Scene,
  width: number,
): Phaser.GameObjects.Text {
  return scene.add.text(TEXT_PADDING, TEXT_PADDING, '', {
    fontFamily: 'Arial, sans-serif',
    fontSize: '28px',
    color: '#f2f2f2',
    lineSpacing: 8,
    wordWrap: {
      width: width - TEXT_PADDING * 2,
    },
  });
}

function createInputZone(scene: Phaser.Scene): Phaser.GameObjects.Zone {
  scene.input.setTopOnly(true);

  const inputZone = scene.add.zone(0, 0, scene.scale.width, scene.scale.height);
  inputZone.setOrigin(0);
  inputZone.setScrollFactor(0);
  inputZone.setDepth(DIALOG_INPUT_DEPTH);
  inputZone.setInteractive(
    new Phaser.Geom.Rectangle(0, 0, scene.scale.width, scene.scale.height),
    Phaser.Geom.Rectangle.Contains,
  );

  return inputZone;
}

function startTyping(dialog: ChoiceDialog, message: string): void {
  stopTyping(dialog);
  dialog.fullMessage = message;
  dialog.text.setText('');
  disableChoiceButtons(dialog.buttons);

  if (!getGameSettings().animationsEnabled) {
    finishTyping(dialog);
    return;
  }

  const characters = Array.from(message);
  let characterIndex = 0;
  let visibleMessage = '';

  function showNextCharacter(): void {
    visibleMessage += characters[characterIndex];
    characterIndex += 1;
    dialog.text.setText(visibleMessage);

    if (characterIndex >= characters.length) {
      finishTyping(dialog);
    }
  }

  if (characters.length === 0) {
    enableChoiceButtons(dialog.buttons);
    return;
  }

  dialog.typingEvent = dialog.scene.time.addEvent({
    delay: TYPEWRITER_DELAY,
    loop: true,
    callback: showNextCharacter,
  });
}

function finishTyping(dialog: ChoiceDialog): void {
  stopTyping(dialog);
  dialog.text.setText(dialog.fullMessage);
  enableChoiceButtons(dialog.buttons);
}

function stopTyping(dialog: ChoiceDialog): void {
  if (dialog.typingEvent === undefined) {
    return;
  }

  dialog.typingEvent.remove(false);
  dialog.typingEvent = undefined;
}

function enableChoiceButtons(buttons: readonly ChoiceButton[]): void {
  for (const button of buttons) {
    button.container.setInteractive(
      new Phaser.Geom.Rectangle(0, 0, CHOICE_WIDTH, CHOICE_HEIGHT),
      Phaser.Geom.Rectangle.Contains,
    );
  }
}

function disableChoiceButtons(buttons: readonly ChoiceButton[]): void {
  for (const button of buttons) {
    button.container.disableInteractive();
  }
}

function destroyInputZone(
  scene: Phaser.Scene,
  inputZone: Phaser.GameObjects.Zone,
  previousInputTopOnly: boolean,
): void {
  if (inputZone.scene !== undefined) {
    inputZone.disableInteractive();
    inputZone.destroy();
  }

  scene.input.setTopOnly(previousInputTopOnly);
}

function destroyChoiceObjects(
  _tween: Phaser.Tweens.Tween,
  targets: Phaser.GameObjects.GameObject[],
): void {
  for (const target of targets) {
    target.destroy();
  }
}

function getParagraphText(paragraph: string): string {
  let message = paragraph.trim();

  if (message.startsWith('<p>')) {
    message = message.slice(3);
  }

  if (message.endsWith('</p>')) {
    message = message.slice(0, -4);
  }

  return message.trim();
}

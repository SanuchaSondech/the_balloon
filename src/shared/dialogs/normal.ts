import Phaser from 'phaser';

const CORNER_RADIUS = 18;
const TEXT_PADDING = 24;
const TYPEWRITER_DELAY = 50;
const DIALOG_FADE_DURATION = 300;

export type NormalDialog = {
  scene: Phaser.Scene;
  container: Phaser.GameObjects.Container;
  text: Phaser.GameObjects.Text;
  fullMessage: string;
  typingEvent: Phaser.Time.TimerEvent | undefined;
};

/**
 * Owns one normal dialog box. Scenes use show(), update() and destroy()
 * without checking whether a dialog already exists.
 */
export class NormalDialogController {
  private dialog: NormalDialog | undefined;

  constructor(private readonly scene: Phaser.Scene) {}

  show(
    x: number,
    y: number,
    width: number,
    height: number,
    paragraph: string,
    onClick: () => void,
    callbackScope: Phaser.Scene,
  ): void {
    this.destroy();

    const dialog = createNormalDialog(this.scene, x, y, width, height, paragraph);
    this.dialog = dialog;
    setNormalDialogClick(dialog, onClick, callbackScope);
  }

  update(paragraph: string): void {
    if (this.dialog === undefined) {
      return;
    }

    updateNormalDialog(this.dialog, paragraph);
  }

  destroy(): void {
    if (this.dialog === undefined) {
      return;
    }

    destroyNormalDialog(this.dialog);
    this.dialog = undefined;
  }
}

/**
 * Creates a simple RPG-style dialog box inside the Phaser canvas.
 *
 * The last argument accepts one paragraph, for example: '<p>Hello.</p>'.
 * The <p> tags are only a familiar way to write the text; Phaser draws the
 * resulting text on the canvas, not as HTML.
 */
export function createNormalDialog(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  paragraph: string,
): NormalDialog {
  const message = getParagraphText(paragraph);
  const background = scene.add.graphics();
  const text = scene.add.text(TEXT_PADDING, TEXT_PADDING, '', {
    fontFamily: 'Arial, sans-serif',
    fontSize: '28px',
    color: '#f2f2f2',
    lineSpacing: 8,
    wordWrap: {
      width: width - TEXT_PADDING * 2,
    },
  });

  background.fillStyle(0x000000, 0.78);
  background.fillRoundedRect(0, 0, width, height, CORNER_RADIUS);

  background.lineStyle(2, 0xc5c8cc, 0.95);
  background.strokeRoundedRect(0, 0, width, height, CORNER_RADIUS);

  background.lineStyle(1, 0xffffff, 0.25);
  background.strokeRoundedRect(4, 4, width - 8, height - 8, CORNER_RADIUS - 4);

  const dialog = scene.add.container(x, y, [background, text]);
  dialog.setScrollFactor(0);
  dialog.setSize(width, height);
  dialog.setAlpha(0);
  dialog.setInteractive(
    new Phaser.Geom.Rectangle(0, 0, width, height),
    Phaser.Geom.Rectangle.Contains,
  );

  const normalDialog: NormalDialog = {
    scene,
    container: dialog,
    text,
    fullMessage: message,
    typingEvent: undefined,
  };

  scene.tweens.add({
    targets: dialog,
    alpha: 1,
    duration: DIALOG_FADE_DURATION,
    ease: 'Sine.easeOut',
  });

  startTyping(normalDialog, message);
  return normalDialog;
}

/** Change the text without creating a new dialog box. */
export function updateNormalDialog(dialog: NormalDialog, paragraph: string): void {
  const message = getParagraphText(paragraph);
  startTyping(dialog, message);
}

/** Returns true while the dialog is revealing text one character at a time. */
export function isNormalDialogTyping(dialog: NormalDialog): boolean {
  return dialog.typingEvent !== undefined;
}

/** Finish the current typewriter effect immediately. */
export function finishNormalDialogText(dialog: NormalDialog): void {
  stopTyping(dialog);
  dialog.text.setText(dialog.fullMessage);
}

/** Run a function when the player clicks or taps the dialog box. */
export function setNormalDialogClick(
  dialog: NormalDialog,
  onClick: () => void,
  callbackScope: Phaser.Scene,
): void {
  function handleDialogClick(): void {
    if (isNormalDialogTyping(dialog)) {
      finishNormalDialogText(dialog);
      return;
    }

    onClick.call(callbackScope);
  }

  dialog.container.on('pointerup', handleDialogClick);
}

/** Remove the dialog box and all of its Phaser objects. */
export function destroyNormalDialog(dialog: NormalDialog): void {
  stopTyping(dialog);
  dialog.container.disableInteractive();
  dialog.scene.tweens.killTweensOf(dialog.container);
  dialog.scene.tweens.add({
    targets: dialog.container,
    alpha: 0,
    duration: DIALOG_FADE_DURATION,
    ease: 'Sine.easeIn',
    onComplete: destroyDialogContainer,
  });
}

function destroyDialogContainer(
  _tween: Phaser.Tweens.Tween,
  targets: Phaser.GameObjects.Container[],
): void {
  const dialogContainer = targets[0];
  dialogContainer.destroy();
}

function startTyping(dialog: NormalDialog, message: string): void {
  stopTyping(dialog);
  dialog.fullMessage = message;
  dialog.text.setText('');

  const characters = Array.from(message);
  let characterIndex = 0;
  let visibleMessage = '';

  function showNextCharacter(): void {
    visibleMessage += characters[characterIndex];
    characterIndex += 1;
    dialog.text.setText(visibleMessage);

    if (characterIndex >= characters.length) {
      stopTyping(dialog);
    }
  }

  if (characters.length === 0) {
    return;
  }

  dialog.typingEvent = dialog.scene.time.addEvent({
    delay: TYPEWRITER_DELAY,
    loop: true,
    callback: showNextCharacter,
  });
}

function stopTyping(dialog: NormalDialog): void {
  if (dialog.typingEvent === undefined) {
    return;
  }

  dialog.typingEvent.remove(false);
  dialog.typingEvent = undefined;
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

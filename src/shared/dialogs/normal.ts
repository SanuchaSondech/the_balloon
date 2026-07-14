import Phaser from 'phaser';
import { getAnimationDuration, getGameSettings } from '../settings/gameSettings';

const CORNER_RADIUS = 18;
const TEXT_PADDING = 24;
const TYPEWRITER_DELAY = 50;
const DIALOG_FADE_DURATION = 300;
const DIALOG_INPUT_DEPTH = 10000;

type NormalDialog = {
  scene: Phaser.Scene;
  container: Phaser.GameObjects.Container;
  inputZone: Phaser.GameObjects.Zone;
  previousInputTopOnly: boolean;
  text: Phaser.GameObjects.Text;
  fullMessage: string;
  typingEvent: Phaser.Time.TimerEvent | undefined;
};

type DialogInputBlock = {
  inputZone: Phaser.GameObjects.Zone;
  previousInputTopOnly: boolean;
};

/**
 * API สำหรับกล่องข้อความ normal ที่ Scene เรียกใช้
 *
 * show()         แสดงข้อความหน้าเดียวและเรียก callback หลังผู้เล่นคลิก
 * showMessages() แสดงข้อความหลายหน้าตามลำดับ
 * update()       เปลี่ยนข้อความของกล่องเดิม
 * destroy()      ปิดกล่องข้อความ
 */
export class NormalDialogController {
  private dialog: NormalDialog | undefined;
  private inputBlock: DialogInputBlock | undefined;
  private messages: readonly string[] = [];
  private messageIndex: number = 0;
  private onMessagesComplete: (() => void) | undefined;
  private messagesCompleteScope: object | undefined;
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
    if (this.inputBlock !== undefined) {
      this.scene.input.setTopOnly(this.inputBlock.previousInputTopOnly);
    }

    if (this.dialog !== undefined) {
      this.scene.input.setTopOnly(this.dialog.previousInputTopOnly);
    }

    this.dialog = undefined;
    this.inputBlock = undefined;
    this.messages = [];
    this.messageIndex = 0;
    this.onMessagesComplete = undefined;
    this.messagesCompleteScope = undefined;
    this.shutdownListenerAttached = false;
  }

  show(
    x: number,
    y: number,
    width: number,
    height: number,
    paragraph: string,
    onClick: () => void,
    callbackScope: object,
  ): void {
    this.attachShutdownListener();
    this.destroy();

    const dialog = createNormalDialog(this.scene, x, y, width, height, paragraph);
    this.dialog = dialog;
    setNormalDialogClick(dialog, onClick, callbackScope);
  }

  /** บล็อก click/tap ทั้งฉากชั่วคราว โดยยังไม่แสดงกล่องข้อความ */
  blockInput(): void {
    this.attachShutdownListener();
    this.destroy();

    const previousInputTopOnly = this.scene.input.topOnly;
    const inputZone = createDialogInputZone(this.scene);

    this.inputBlock = {
      inputZone,
      previousInputTopOnly,
    };
  }

  /** แสดงข้อความตามลำดับ กดหลังพิมพ์จบเพื่ออ่านข้อความถัดไป */
  showMessages(
    x: number,
    y: number,
    width: number,
    height: number,
    messages: readonly string[],
    onComplete?: () => void,
    callbackScope?: object,
  ): void {
    const firstMessage = messages[0];

    if (firstMessage === undefined) {
      this.destroy();
      return;
    }

    this.show(x, y, width, height, firstMessage, this.showNextMessage, this);
    this.messages = messages;
    this.messageIndex = 1;
    this.onMessagesComplete = onComplete;
    this.messagesCompleteScope = callbackScope;
  }

  update(paragraph: string): void {
    if (this.dialog === undefined) {
      return;
    }

    startTyping(this.dialog, getParagraphText(paragraph));
  }

  destroy(): void {
    this.messages = [];
    this.messageIndex = 0;
    this.onMessagesComplete = undefined;
    this.messagesCompleteScope = undefined;

    if (this.inputBlock !== undefined) {
      destroyDialogInputZone(
        this.scene,
        this.inputBlock.inputZone,
        this.inputBlock.previousInputTopOnly,
      );
      this.inputBlock = undefined;
    }

    if (this.dialog === undefined) {
      return;
    }

    destroyNormalDialog(this.dialog);
    this.dialog = undefined;
  }

  private showNextMessage(): void {
    const message = this.messages[this.messageIndex];

    if (message === undefined) {
      const onComplete = this.onMessagesComplete;
      const callbackScope = this.messagesCompleteScope;

      this.destroy();

      if (onComplete !== undefined) {
        onComplete.call(callbackScope);
      }

      return;
    }

    this.update(message);
    this.messageIndex += 1;
  }
}

// -----------------------------------------------------------------------------
// สร้างหน้าตากล่องข้อความ
// -----------------------------------------------------------------------------

function createNormalDialog(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  paragraph: string,
): NormalDialog {
  const message = getParagraphText(paragraph);
  const background = createDialogBackground(scene, width, height);
  const text = createDialogText(scene, width);
  const container = scene.add.container(x, y, [background, text]);
  const previousInputTopOnly = scene.input.topOnly;
  const inputZone = createDialogInputZone(scene);

  container.setScrollFactor(0);
  container.setSize(width, height);
  container.setAlpha(0);
  container.setDepth(DIALOG_INPUT_DEPTH + 1);

  const dialog: NormalDialog = {
    scene,
    container,
    inputZone,
    previousInputTopOnly,
    text,
    fullMessage: message,
    typingEvent: undefined,
  };

  scene.tweens.add({
    targets: container,
    alpha: 1,
    duration: getAnimationDuration(DIALOG_FADE_DURATION),
    ease: 'Sine.easeOut',
  });

  startTyping(dialog, message);
  return dialog;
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

function createDialogInputZone(scene: Phaser.Scene): Phaser.GameObjects.Zone {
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

// -----------------------------------------------------------------------------
// รับ click/tap และลบกล่องข้อความ
// -----------------------------------------------------------------------------

function setNormalDialogClick(
  dialog: NormalDialog,
  onClick: () => void,
  callbackScope: object,
): void {
  function handleDialogClick(): void {
    if (dialog.typingEvent !== undefined) {
      finishNormalDialogText(dialog);
      return;
    }

    onClick.call(callbackScope);
  }

  dialog.inputZone.on('pointerup', handleDialogClick);
}

function destroyNormalDialog(dialog: NormalDialog): void {
  stopTyping(dialog);
  destroyDialogInputZone(
    dialog.scene,
    dialog.inputZone,
    dialog.previousInputTopOnly,
  );
  dialog.scene.tweens.killTweensOf(dialog.container);
  dialog.scene.tweens.add({
    targets: dialog.container,
    alpha: 0,
    duration: getAnimationDuration(DIALOG_FADE_DURATION),
    ease: 'Sine.easeIn',
    onComplete: destroyDialogContainer,
  });
}

function destroyDialogInputZone(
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

function destroyDialogContainer(
  _tween: Phaser.Tweens.Tween,
  targets: Phaser.GameObjects.Container[],
): void {
  const dialogContainer = targets[0];
  dialogContainer.destroy();
}

// -----------------------------------------------------------------------------
// Typewriter
// -----------------------------------------------------------------------------

function startTyping(dialog: NormalDialog, message: string): void {
  stopTyping(dialog);
  dialog.fullMessage = message;
  dialog.text.setText('');

  if (!getGameSettings().animationsEnabled) {
    dialog.text.setText(message);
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

function finishNormalDialogText(dialog: NormalDialog): void {
  stopTyping(dialog);
  dialog.text.setText(dialog.fullMessage);
}

function stopTyping(dialog: NormalDialog): void {
  if (dialog.typingEvent === undefined) {
    return;
  }

  dialog.typingEvent.remove(false);
  dialog.typingEvent = undefined;
}

// -----------------------------------------------------------------------------
// Utility
// -----------------------------------------------------------------------------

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

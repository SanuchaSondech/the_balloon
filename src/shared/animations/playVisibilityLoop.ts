import Phaser from 'phaser';
import {
  getGameSettings,
  subscribeToGameSettings,
  type GameSettings,
} from '../settings/gameSettings';

/** สลับการแสดงผลของภาพหลายชิ้น เหมาะกับเฟรมที่แต่ละภาพมีตำแหน่งต่างกัน */
export function playVisibilityLoop(
  scene: Phaser.Scene,
  frames: readonly Phaser.GameObjects.Image[],
  framesPerSecond: number,
): void {
  if (frames.length === 0) {
    throw new Error('Visibility loop needs at least one image.');
  }

  let frameIndex = 0;
  let timer: Phaser.Time.TimerEvent | undefined;

  function showNextFrame(): void {
    frames[frameIndex].setVisible(false);
    frameIndex += 1;

    if (frameIndex >= frames.length) {
      frameIndex = 0;
    }

    frames[frameIndex].setVisible(true);
  }

  function showFirstFrame(): void {
    frameIndex = 0;

    for (let index = 0; index < frames.length; index += 1) {
      frames[index].setVisible(index === frameIndex);
    }
  }

  function startLoop(): void {
    if (timer !== undefined) {
      return;
    }

    timer = scene.time.addEvent({
      delay: 1000 / framesPerSecond,
      loop: true,
      callback: showNextFrame,
    });
  }

  function removeTimer(): void {
    if (timer !== undefined) {
      timer.remove(false);
      timer = undefined;
    }
  }

  function stopLoop(): void {
    removeTimer();
    showFirstFrame();
  }

  function handleSettingsChange(settings: GameSettings): void {
    if (settings.animationsEnabled) {
      startLoop();
      return;
    }

    stopLoop();
  }

  const unsubscribe = subscribeToGameSettings(handleSettingsChange);

  function cleanUp(): void {
    removeTimer();
    unsubscribe();
  }

  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanUp);
  showFirstFrame();
  handleSettingsChange(getGameSettings());
}

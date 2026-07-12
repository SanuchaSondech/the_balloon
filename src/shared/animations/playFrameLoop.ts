import Phaser from 'phaser';
import {
  getGameSettings,
  subscribeToGameSettings,
  type GameSettings,
} from '../settings/gameSettings';

/**
 * สลับ texture ของภาพเดิมตามลำดับแบบวนซ้ำ
 *
 * intervalMs คือเวลาที่รอก่อนเปลี่ยนเป็นภาพถัดไป เช่น 500 = 2 เฟรมต่อวินาที
 */
export function playFrameLoop(
  target: Phaser.GameObjects.Image,
  frameKeys: readonly string[],
  intervalMs: number,
): void {
  if (frameKeys.length === 0) {
    throw new Error('Frame loop needs at least one texture key.');
  }

  let frameIndex = 0;
  let timer: Phaser.Time.TimerEvent | undefined;

  function showNextFrame(): void {
    frameIndex += 1;

    if (frameIndex >= frameKeys.length) {
      frameIndex = 0;
    }

    target.setTexture(frameKeys[frameIndex]);
  }

  function showFirstFrame(): void {
    frameIndex = 0;
    target.setTexture(frameKeys[frameIndex]);
  }

  function startLoop(): void {
    if (timer !== undefined) {
      return;
    }

    timer = target.scene.time.addEvent({
      delay: intervalMs,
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

  target.scene.events.once(Phaser.Scenes.Events.SHUTDOWN, cleanUp);
  handleSettingsChange(getGameSettings());
}

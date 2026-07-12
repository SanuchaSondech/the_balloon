import Phaser from 'phaser';

/**
 * สลับ texture ของภาพเดิมตามลำดับแบบวนซ้ำ
 *
 * intervalMs คือเวลาที่รอก่อนเปลี่ยนเป็นภาพถัดไป เช่น 500 = 2 เฟรมต่อวินาที
 */
export function playFrameLoop(
  target: Phaser.GameObjects.Image,
  frameKeys: readonly string[],
  intervalMs: number,
): Phaser.Time.TimerEvent {
  if (frameKeys.length === 0) {
    throw new Error('Frame loop needs at least one texture key.');
  }

  let frameIndex = 0;

  function showNextFrame(): void {
    frameIndex += 1;

    if (frameIndex >= frameKeys.length) {
      frameIndex = 0;
    }

    target.setTexture(frameKeys[frameIndex]);
  }

  return target.scene.time.addEvent({
    delay: intervalMs,
    loop: true,
    callback: showNextFrame,
  });
}

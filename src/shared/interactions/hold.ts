import Phaser from 'phaser';

/** Reusable interaction for screens requiring press-and-hold. */
export function enableHold(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Image,
  holdMs: number,
  onComplete: () => void,
): void {
  let timer: Phaser.Time.TimerEvent | undefined;

  function cancelHold(): void {
    if (timer !== undefined) {
      timer.remove(false);
      timer = undefined;
    }
  }

  function startHold(): void {
    cancelHold();
    timer = scene.time.delayedCall(holdMs, onComplete);
  }

  target.setInteractive({ pixelPerfect: true, alphaTolerance: 1, useHandCursor: true });
  target.on('pointerdown', startHold);
  target.on('pointerup', cancelHold);
  target.on('pointerout', cancelHold);
}

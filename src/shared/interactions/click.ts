import Phaser from 'phaser';

/** Reusable interaction for screens whose object only needs a click/tap. */
export function enableClick(
  target: Phaser.GameObjects.Image,
  onClick: () => void,
  callbackContext: Phaser.Scene,
): void {
  target.setInteractive({ pixelPerfect: true, alphaTolerance: 1, useHandCursor: true });
  target.on('pointerup', onClick, callbackContext);
}

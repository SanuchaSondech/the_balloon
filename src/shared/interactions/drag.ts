import Phaser from 'phaser';

type DragBounds = Readonly<{ width: number; height: number }>;

/** Enable pixel-perfect drag interaction and keep the object inside the screen. */
export function enableDrag(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Image,
  bounds: DragBounds,
): void {
  target.setInteractive({ pixelPerfect: true, alphaTolerance: 1, useHandCursor: true });
  scene.input.setDraggable(target);

  function moveDraggedTarget(
    _pointer: Phaser.Input.Pointer,
    dragX: number,
    dragY: number,
  ): void {
    const minimumX = target.displayWidth * target.originX;
    const maximumX = bounds.width - target.displayWidth * (1 - target.originX);
    const minimumY = target.displayHeight * target.originY;
    const maximumY = bounds.height - target.displayHeight * (1 - target.originY);

    target.setPosition(
      Phaser.Math.Clamp(dragX, minimumX, maximumX),
      Phaser.Math.Clamp(dragY, minimumY, maximumY),
    );
  }

  target.on('drag', moveDraggedTarget);
}

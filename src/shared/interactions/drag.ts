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

  function moveDraggedTarget(_pointer: Phaser.Input.Pointer, dragX: number, dragY: number): void {
    target.setPosition(
      Phaser.Math.Clamp(dragX, 0, bounds.width - target.width),
      Phaser.Math.Clamp(dragY, 0, bounds.height - target.height),
    );
  }

  target.on('drag', moveDraggedTarget);
}

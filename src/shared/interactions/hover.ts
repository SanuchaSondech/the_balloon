import Phaser from 'phaser';

type HoverOutlineOptions = {
  color: number;
  padding?: number;
};

/**
 * Shows a pre-made outline image behind an already-interactive object.
 * It has no shader effect, so showing and hiding it is immediate.
 */
export function enableHoverOutline(
  target: Phaser.GameObjects.Image,
  outline: Phaser.GameObjects.Image,
  options: HoverOutlineOptions,
): void {
  let padding = 12;

  if (options.padding !== undefined) {
    padding = options.padding;
  }
  outline.setTint(options.color);
  outline.setVisible(false);

  function alignOutline(): void {
    outline.setPosition(
      target.x - padding * target.scaleX,
      target.y - padding * target.scaleY,
    );
    outline.setScale(target.scaleX, target.scaleY);
  }

  function showOutline(): void {
    alignOutline();
    outline.setVisible(true);
  }

  function hideOutline(): void {
    outline.setVisible(false);
  }

  target.on('pointerover', showOutline);
  target.on('pointerout', hideOutline);
  target.on('pointerdown', hideOutline);
}

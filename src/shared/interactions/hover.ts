import Phaser from 'phaser';

type HoverShadowOptions = {
  color: number;
  padding?: number;
};

const FADE_DURATION = 300;

/**
 * Shows a pre-rendered soft shadow behind an already-interactive object.
 * The shadow texture has a built-in alpha gradient, so no shader is needed.
 */
export function enableHoverShadow(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Image,
  shadow: Phaser.GameObjects.Image,
  options: HoverShadowOptions,
): void {
  let padding = 24;

  if (options.padding !== undefined) {
    padding = options.padding;
  }

  shadow.setTint(options.color);
  shadow.setAlpha(0);
  shadow.setVisible(false);

  function alignShadow(): void {
    shadow.setPosition(
      target.x - padding * target.scaleX,
      target.y - padding * target.scaleY,
    );
    shadow.setScale(target.scaleX, target.scaleY);
  }

  function hideShadowAfterFade(): void {
    shadow.setVisible(false);
  }

  function showShadow(): void {
    // The real object keeps its original color. Only the shadow is colored.
    target.clearTint();
    alignShadow();
    shadow.setVisible(true);

    scene.tweens.killTweensOf(shadow);
    scene.tweens.add({
      targets: shadow,
      alpha: 1,
      duration: FADE_DURATION,
      ease: 'Linear',
    });
  }

  function hideShadow(): void {
    target.clearTint();

    scene.tweens.killTweensOf(shadow);
    scene.tweens.add({
      targets: shadow,
      alpha: 0,
      duration: FADE_DURATION,
      ease: 'Linear',
      onComplete: hideShadowAfterFade,
    });
  }

  target.on('pointerover', showShadow);
  target.on('pointerout', hideShadow);
  target.on('pointerdown', hideShadow);
}

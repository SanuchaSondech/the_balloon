import Phaser from 'phaser';
import { getAnimationDuration } from '../settings/gameSettings';

export type HoverShadowOptions = {
  color: number;
  padding?: number;
};

const FADE_DURATION = 300;
export const DEFAULT_HOVER_PADDING = 24;

/** จัดตำแหน่งและขนาดของภาพ hover shadow ให้ตรงกับภาพจริง */
export function alignHoverShadow(
  target: Phaser.GameObjects.Image,
  shadow: Phaser.GameObjects.Image,
  padding: number = DEFAULT_HOVER_PADDING,
): void {
  shadow.setOrigin(target.originX, target.originY);
  shadow.setPosition(
    target.x + padding * target.scaleX * (target.originX * 2 - 1),
    target.y + padding * target.scaleY * (target.originY * 2 - 1),
  );
  shadow.setScale(target.scaleX, target.scaleY);
}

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
  let padding = DEFAULT_HOVER_PADDING;

  if (options.padding !== undefined) {
    padding = options.padding;
  }

  shadow.setTint(options.color);
  shadow.setAlpha(0);
  shadow.setVisible(false);

  function alignShadow(): void {
    alignHoverShadow(target, shadow, padding);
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
      duration: getAnimationDuration(FADE_DURATION),
      ease: 'Linear',
    });
  }

  function hideShadow(): void {
    target.clearTint();

    scene.tweens.killTweensOf(shadow);
    scene.tweens.add({
      targets: shadow,
      alpha: 0,
      duration: getAnimationDuration(FADE_DURATION),
      ease: 'Linear',
      onComplete: hideShadowAfterFade,
    });
  }

  target.on('pointerover', showShadow);
  target.on('pointerout', hideShadow);
  target.on('pointerdown', hideShadow);
}

/**
 * เมื่อ pointer อยู่บน target ตัวใดตัวหนึ่ง ให้ shadow ทุกชิ้นในชุดแสดงพร้อมกัน
 * targets และ shadows ต้องเรียงลำดับคู่กัน
 */
export function enableHoverShadowGroup(
  scene: Phaser.Scene,
  targets: readonly Phaser.GameObjects.Image[],
  shadows: readonly Phaser.GameObjects.Image[],
  options: HoverShadowOptions,
): void {
  if (targets.length !== shadows.length) {
    throw new Error('Each hover target needs one matching shadow.');
  }

  let padding = DEFAULT_HOVER_PADDING;

  if (options.padding !== undefined) {
    padding = options.padding;
  }

  function alignShadow(
    target: Phaser.GameObjects.Image,
    shadow: Phaser.GameObjects.Image,
  ): void {
    alignHoverShadow(target, shadow, padding);
  }

  function showAllShadows(): void {
    for (let index = 0; index < targets.length; index += 1) {
      const target = targets[index];
      const shadow = shadows[index];

      target.clearTint();
      alignShadow(target, shadow);
      shadow.setVisible(true);
      scene.tweens.killTweensOf(shadow);
      scene.tweens.add({
        targets: shadow,
        alpha: 1,
        duration: getAnimationDuration(FADE_DURATION),
        ease: 'Linear',
      });
    }
  }

  function hideOneShadow(shadow: Phaser.GameObjects.Image): void {
    function hideShadowAfterFade(): void {
      shadow.setVisible(false);
    }

    scene.tweens.killTweensOf(shadow);
    scene.tweens.add({
      targets: shadow,
      alpha: 0,
      duration: getAnimationDuration(FADE_DURATION),
      ease: 'Linear',
      onComplete: hideShadowAfterFade,
    });
  }

  function hideAllShadows(): void {
    for (let index = 0; index < targets.length; index += 1) {
      const target = targets[index];
      const shadow = shadows[index];

      target.clearTint();
      hideOneShadow(shadow);
    }
  }

  for (let index = 0; index < targets.length; index += 1) {
    const target = targets[index];
    const shadow = shadows[index];

    shadow.setTint(options.color);
    shadow.setAlpha(0);
    shadow.setVisible(false);

    target.on('pointerover', showAllShadows);
    target.on('pointerout', hideAllShadows);
  }
}

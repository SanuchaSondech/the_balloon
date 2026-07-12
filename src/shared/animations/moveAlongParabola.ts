import Phaser from 'phaser';
import { getAnimationDuration } from '../settings/gameSettings';

type ParabolaMoveOptions = {
  x: number;
  y: number;
  scale: number;
  arcHeight: number;
  duration: number;
};

/** เคลื่อน Container ไปจุดหมายด้วยเส้นพาราโบลา พร้อมปรับ scale อย่างต่อเนื่อง */
export function moveAlongParabola(
  scene: Phaser.Scene,
  target: Phaser.GameObjects.Container,
  options: ParabolaMoveOptions,
): Phaser.Tweens.Tween {
  const startX = target.x;
  const startY = target.y;
  const startScale = target.scaleX;

  function updatePosition(
    _tween: Phaser.Tweens.Tween,
    _counterTarget: object,
    _key: string,
    progress: number,
  ): void {
    const x = startX + (options.x - startX) * progress;
    const y = startY + (options.y - startY) * progress;
    const upwardArc = options.arcHeight * 4 * progress * (1 - progress);
    const scale = startScale + (options.scale - startScale) * progress;

    target.setPosition(x, y - upwardArc);
    target.setScale(scale);
  }

  return scene.tweens.addCounter({
    from: 0,
    to: 1,
    duration: getAnimationDuration(options.duration),
    ease: 'Linear',
    onUpdate: updatePosition,
  });
}

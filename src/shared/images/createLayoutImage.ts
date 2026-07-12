import Phaser from 'phaser';

export type ImageLayout = {
  x: number;
  y: number;
  scale: number;
  origin: number;
  originY?: number;
};

/** สร้างภาพโดยใช้ตำแหน่งและขนาดจาก layout.ts */
export function createLayoutImage(
  scene: Phaser.Scene,
  textureKey: string,
  layout: ImageLayout,
): Phaser.GameObjects.Image {
  const image = scene.add.image(layout.x, layout.y, textureKey);

  if (layout.originY === undefined) {
    image.setOrigin(layout.origin);
  } else {
    image.setOrigin(layout.origin, layout.originY);
  }

  image.setScale(layout.scale);
  return image;
}

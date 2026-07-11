import Phaser from 'phaser';

/** Show one background frame at a time and loop at the requested frame rate. */
export function playFrameLoop(
  scene: Phaser.Scene,
  frameKeys: readonly string[],
  framesPerSecond: number,
): Phaser.GameObjects.Image {
  if (frameKeys.length === 0) {
    throw new Error('A background loop needs at least one frame.');
  }

  const background = scene.add.image(0, 0, frameKeys[0]).setOrigin(0);
  let frameIndex = 0;

  function showNextBackgroundFrame(): void {
    frameIndex = (frameIndex + 1) % frameKeys.length;
    background.setTexture(frameKeys[frameIndex]);
  }

  scene.time.addEvent({
    delay: 1000 / framesPerSecond,
    loop: true,
    callback: showNextBackgroundFrame,
  });

  return background;
}

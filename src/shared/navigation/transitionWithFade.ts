import Phaser from 'phaser';
import { getGameSettings } from '../settings/gameSettings';

/** เปลี่ยน Scene ด้วยการ cross-fade สีดำแบบ ease-in-out */
export function transitionWithFade(
  scene: Phaser.Scene,
  targetSceneKey: string,
  duration: number = 500,
): void {
  if (!scene.input.enabled) {
    return;
  }
  scene.input.enabled = false;

  if (!getGameSettings().animationsEnabled) {
    scene.scene.start(targetSceneKey);
    return;
  }

  const halfDuration = duration / 2;

  scene.cameras.main.fadeOut(halfDuration, 0, 0, 0);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
    scene.scene.start(targetSceneKey);

    const targetScene = scene.scene.get(targetSceneKey);

    if (targetScene) {
      targetScene.cameras.main.fadeIn(halfDuration, 0, 0, 0);
    }
  });
}

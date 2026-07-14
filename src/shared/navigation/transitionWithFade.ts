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

  const targetScene = scene.scene.get(targetSceneKey);

  if (targetScene === undefined) {
    scene.input.enabled = true;
    console.error(`Cannot navigate to unknown Scene: ${targetSceneKey}`);
    return;
  }

  function prepareTargetScene(): void {
    targetScene.input.enabled = true;

    if (getGameSettings().animationsEnabled) {
      targetScene.cameras.main.fadeIn(duration / 2, 0, 0, 0);
    }
  }

  targetScene.events.once(
    Phaser.Scenes.Events.START,
    prepareTargetScene,
  );

  if (!getGameSettings().animationsEnabled) {
    scene.scene.start(targetSceneKey);
    return;
  }

  const halfDuration = duration / 2;

  scene.cameras.main.fadeOut(halfDuration, 0, 0, 0);
  scene.cameras.main.once(Phaser.Cameras.Scene2D.Events.FADE_OUT_COMPLETE, () => {
    scene.scene.start(targetSceneKey);
  });
}

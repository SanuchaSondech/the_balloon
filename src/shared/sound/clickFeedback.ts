import Phaser from 'phaser';
import { gameSound } from './gameSound';
import { globalSoundAssets, globalSoundKeys } from './globalSoundAssets';

const CLICK_VOLUME = 0.28;

/** Loads the click sound shared by every Screen. */
export function loadGlobalClickSound(scene: Phaser.Scene): void {
  if (scene.cache.audio.exists(globalSoundKeys.click)) {
    return;
  }

  scene.load.audio(globalSoundKeys.click, globalSoundAssets.click);
}

/** Plays one short click for every click/tap inside the Phaser canvas. */
export function enableGlobalClickSound(scene: Phaser.Scene): void {
  function playGlobalClickSound(): void {
    gameSound.playEffect(scene, globalSoundKeys.click, { volume: CLICK_VOLUME });
  }

  function removeGlobalClickSound(): void {
    scene.input.off('pointerdown', playGlobalClickSound);
  }

  scene.input.on('pointerdown', playGlobalClickSound);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, removeGlobalClickSound);
}

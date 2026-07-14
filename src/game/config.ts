import Phaser from 'phaser';
import { Screen1Scene } from '../acts/act-0/screen-1/Screen1Scene';
import { Screen2Scene } from '../acts/act-0/screen-2/Screen2Scene';
import { Screen3Scene } from '../acts/act-0/screen-3/Screen3Scene';
import { Screen4Scene } from '../acts/act-0/screen-4/Screen4Scene';
import { Screen1Scene as Act1Screen1Scene } from '../acts/act-1/screen-1/Screen1Scene';
import { Screen2Scene as Act1Screen2Scene } from '../acts/act-1/screen-2/Screen2Scene';

export const gameConfig: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'app',
  width: 1920,
  height: 1080,
  backgroundColor: '#101a2d',
  scale: {
    // Keep the whole 1920×1080 scene visible without stretching it.
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  scene: [
    Screen1Scene,
    Screen2Scene,
    Screen3Scene,
    Screen4Scene,
    Act1Screen1Scene,
    Act1Screen2Scene,
  ],
};

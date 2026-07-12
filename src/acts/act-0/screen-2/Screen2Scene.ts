import Phaser from 'phaser';
import { screen2Assets } from './assets';
import { layout } from './layout';

export class Screen2Scene extends Phaser.Scene {
  constructor() {
    super('act-0-screen-2');
  }

  preload(): void {
    // Example:
    // this.load.image('my-object', screen2Assets.key);
  }

  create(): void {
    // Example:
    // const object = this.add.image(layout.key.x, layout.key.y, 'my-object');
    // object.setOrigin(0);
    // object.setScale(layout.key.scale);
  }
}

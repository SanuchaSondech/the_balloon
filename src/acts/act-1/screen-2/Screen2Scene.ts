import Phaser from 'phaser';
import { screen2Assets } from './assets';
import { layout } from './layout';

export class Screen2Scene extends Phaser.Scene {
  // WIP: Scene นี้ลงทะเบียนไว้เพื่อรองรับทางออกจาก Act 1 Screen 1
  // แต่ยังไม่มี gameplay จนกว่าจะเริ่มพัฒนา Screen นี้
  constructor() {
    super('act-1-screen-2');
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

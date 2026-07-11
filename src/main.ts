import Phaser from 'phaser';
import './style.css';
import { gameConfig } from './game/config';
import { installGameDebugTools } from './game/debug';

const game = new Phaser.Game(gameConfig);

if (import.meta.env.DEV) {
  installGameDebugTools(game);
}

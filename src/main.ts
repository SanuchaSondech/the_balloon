import Phaser from 'phaser';
import './style.css';
import { gameConfig } from './game/config';
import { installGameDebugTools } from './game/debug';
import { createSettingsMenu } from './shared/settings/createSettingsMenu';

const game = new Phaser.Game(gameConfig);
createSettingsMenu();

if (import.meta.env.DEV) {
  installGameDebugTools(game);
}

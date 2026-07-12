import Phaser from 'phaser';
import { getGameSettings, subscribeToGameSettings } from '../settings/gameSettings';

type EffectOptions = Phaser.Types.Sound.SoundConfig;
type MusicOptions = Phaser.Types.Sound.SoundConfig;
type AdjustableMusic = Phaser.Sound.HTML5AudioSound | Phaser.Sound.WebAudioSound;

/**
 * จุดกลางสำหรับเล่นเสียงของเกม
 *
 * ยังไม่มีไฟล์เสียงในโปรเจกต์ จึงไม่มีเสียงถูกเล่นเองในตอนนี้
 * เมื่อเพิ่มไฟล์แล้ว Scene ต้องเรียก playEffect() หรือ playMusic() ผ่าน object นี้
 */
class GameSoundController {
  private music: AdjustableMusic | undefined;
  private musicBaseVolume: number = 1;

  constructor() {
    subscribeToGameSettings(this.applyMusicVolume.bind(this));
  }

  playEffect(scene: Phaser.Scene, key: string, options: EffectOptions = {}): void {
    const volume = getOptionVolume(options, 1) * getGameSettings().effectsVolume;

    scene.sound.play(key, {
      ...options,
      volume,
    });
  }

  playMusic(scene: Phaser.Scene, key: string, options: MusicOptions = {}): void {
    this.stopMusic();
    this.musicBaseVolume = getOptionVolume(options, 1);
    this.music = scene.sound.add(key, {
      ...options,
      loop: true,
      volume: this.musicBaseVolume * getGameSettings().musicVolume,
    }) as AdjustableMusic;
    this.music.play();
  }

  stopMusic(): void {
    if (this.music === undefined) {
      return;
    }

    this.music.stop();
    this.music.destroy();
    this.music = undefined;
  }

  private applyMusicVolume(): void {
    if (this.music === undefined) {
      return;
    }

    this.music.setVolume(this.musicBaseVolume * getGameSettings().musicVolume);
  }
}

function getOptionVolume(options: Phaser.Types.Sound.SoundConfig, fallback: number): number {
  if (options.volume === undefined) {
    return fallback;
  }

  return options.volume;
}

export const gameSound = new GameSoundController();

export type GameLanguage = 'th' | 'en';

export type GameSettings = Readonly<{
  effectsVolume: number;
  musicVolume: number;
  animationsEnabled: boolean;
  language: GameLanguage;
}>;

type SettingsChange = Partial<GameSettings>;
type SettingsListener = (settings: GameSettings) => void;

const STORAGE_KEY = 'the-balloon-settings';

const defaultGameSettings: GameSettings = {
  effectsVolume: 0.6,
  musicVolume: 0.25,
  animationsEnabled: true,
  language: 'th',
};

let gameSettings: GameSettings = loadGameSettings();
const listeners = new Set<SettingsListener>();

export function getGameSettings(): GameSettings {
  return gameSettings;
}

/** Returns 0 when reduced motion is enabled, otherwise keeps the requested duration. */
export function getAnimationDuration(duration: number): number {
  if (!gameSettings.animationsEnabled) {
    return 0;
  }

  return duration;
}

export function updateGameSettings(change: SettingsChange): void {
  gameSettings = {
    effectsVolume: getVolume(change.effectsVolume, gameSettings.effectsVolume),
    musicVolume: getVolume(change.musicVolume, gameSettings.musicVolume),
    animationsEnabled: getBoolean(
      change.animationsEnabled,
      gameSettings.animationsEnabled,
    ),
    language: getLanguage(change.language, gameSettings.language),
  };

  saveGameSettings(gameSettings);
  notifyListeners();
}

export function subscribeToGameSettings(listener: SettingsListener): () => void {
  listeners.add(listener);

  function unsubscribe(): void {
    listeners.delete(listener);
  }

  return unsubscribe;
}

function loadGameSettings(): GameSettings {
  try {
    const savedSettings = window.localStorage.getItem(STORAGE_KEY);

    if (savedSettings === null) {
      return defaultGameSettings;
    }

    const savedValue: unknown = JSON.parse(savedSettings);

    if (!isSettingsObject(savedValue)) {
      return defaultGameSettings;
    }

    return {
      effectsVolume: getVolume(savedValue.effectsVolume, defaultGameSettings.effectsVolume),
      musicVolume: getVolume(savedValue.musicVolume, defaultGameSettings.musicVolume),
      animationsEnabled: getBoolean(
        savedValue.animationsEnabled,
        defaultGameSettings.animationsEnabled,
      ),
      language: getLanguage(savedValue.language, defaultGameSettings.language),
    };
  } catch {
    return defaultGameSettings;
  }
}

function saveGameSettings(settings: GameSettings): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // The game still works when the browser blocks localStorage.
  }
}

function notifyListeners(): void {
  for (const listener of listeners) {
    listener(gameSettings);
  }
}

function isSettingsObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function getVolume(value: unknown, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }

  return Math.min(1, Math.max(0, value));
}

function getBoolean(value: unknown, fallback: boolean): boolean {
  if (typeof value !== 'boolean') {
    return fallback;
  }

  return value;
}

function getLanguage(value: unknown, fallback: GameLanguage): GameLanguage {
  if (value === 'th' || value === 'en') {
    return value;
  }

  return fallback;
}

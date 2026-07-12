import {
  getGameSettings,
  subscribeToGameSettings,
  updateGameSettings,
  type GameLanguage,
  type GameSettings,
} from './gameSettings';

type SettingsLabels = {
  title: string;
  effects: string;
  music: string;
  animations: string;
  language: string;
  enabled: string;
  disabled: string;
  close: string;
  open: string;
};

type SettingsMenuElements = {
  root: HTMLDivElement;
  openButton: HTMLButtonElement;
  panel: HTMLDivElement;
  title: HTMLHeadingElement;
  effectsLabel: HTMLLabelElement;
  effectsValue: HTMLSpanElement;
  effectsSlider: HTMLInputElement;
  musicLabel: HTMLLabelElement;
  musicValue: HTMLSpanElement;
  musicSlider: HTMLInputElement;
  animationsLabel: HTMLSpanElement;
  animationsToggle: HTMLButtonElement;
  languageLabel: HTMLSpanElement;
  languageSelect: HTMLSelectElement;
  closeButton: HTMLButtonElement;
};

const labels: Record<GameLanguage, SettingsLabels> = {
  th: {
    title: 'ตั้งค่า',
    effects: 'เสียงเอฟเฟกต์',
    music: 'เพลง',
    animations: 'ภาพเคลื่อนไหว',
    language: 'ภาษา',
    enabled: 'เปิด',
    disabled: 'ปิด',
    close: 'ปิด',
    open: 'เปิดการตั้งค่า',
  },
  en: {
    title: 'Settings',
    effects: 'Sound effects',
    music: 'Music',
    animations: 'Animations',
    language: 'Language',
    enabled: 'On',
    disabled: 'Off',
    close: 'Close',
    open: 'Open settings',
  },
};

/** Creates the small DOM settings interface outside the Phaser canvas. */
export function createSettingsMenu(): void {
  const existingMenu = document.getElementById('game-settings');

  if (existingMenu !== null) {
    return;
  }

  const elements = createMenuElements();
  document.body.append(elements.root);
  connectMenuEvents(elements);

  function renderSettings(settings: GameSettings): void {
    const text = labels[settings.language];

    document.documentElement.lang = settings.language;
    elements.title.textContent = text.title;
    elements.effectsLabel.textContent = text.effects;
    elements.musicLabel.textContent = text.music;
    elements.animationsLabel.textContent = text.animations;
    elements.languageLabel.textContent = text.language;
    elements.closeButton.textContent = text.close;
    elements.openButton.setAttribute('aria-label', text.open);
    elements.effectsSlider.value = String(Math.round(settings.effectsVolume * 100));
    elements.effectsValue.textContent = `${elements.effectsSlider.value}%`;
    elements.musicSlider.value = String(Math.round(settings.musicVolume * 100));
    elements.musicValue.textContent = `${elements.musicSlider.value}%`;
    elements.animationsToggle.textContent = settings.animationsEnabled
      ? text.enabled
      : text.disabled;
    elements.animationsToggle.setAttribute(
      'aria-pressed',
      String(settings.animationsEnabled),
    );
    elements.languageSelect.value = settings.language;
  }

  subscribeToGameSettings(renderSettings);
  renderSettings(getGameSettings());
}

function createMenuElements(): SettingsMenuElements {
  const root = document.createElement('div');
  root.id = 'game-settings';

  const openButton = document.createElement('button');
  openButton.className = 'settings-open-button';
  openButton.type = 'button';
  openButton.textContent = '⚙';

  const panel = document.createElement('div');
  panel.className = 'settings-panel';

  const dialog = document.createElement('section');
  dialog.className = 'settings-dialog';
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');

  const title = document.createElement('h1');
  title.className = 'settings-title';

  const effectsRow = createSliderRow('settings-effects');
  const musicRow = createSliderRow('settings-music');
  const animationsRow = document.createElement('div');
  animationsRow.className = 'settings-row settings-toggle-row';
  const animationsLabel = document.createElement('span');
  const animationsToggle = document.createElement('button');
  animationsToggle.type = 'button';
  animationsToggle.className = 'settings-toggle';
  animationsRow.append(animationsLabel, animationsToggle);

  const languageRow = document.createElement('label');
  languageRow.className = 'settings-row settings-language-row';
  const languageLabel = document.createElement('span');
  const languageSelect = document.createElement('select');
  languageSelect.className = 'settings-select';
  languageSelect.append(createLanguageOption('th', 'ไทย'));
  languageSelect.append(createLanguageOption('en', 'English'));
  languageRow.append(languageLabel, languageSelect);

  const closeButton = document.createElement('button');
  closeButton.className = 'settings-close-button';
  closeButton.type = 'button';

  dialog.append(
    title,
    effectsRow.row,
    musicRow.row,
    animationsRow,
    languageRow,
    closeButton,
  );
  panel.append(dialog);
  root.append(openButton, panel);

  return {
    root,
    openButton,
    panel,
    title,
    effectsLabel: effectsRow.label,
    effectsValue: effectsRow.value,
    effectsSlider: effectsRow.slider,
    musicLabel: musicRow.label,
    musicValue: musicRow.value,
    musicSlider: musicRow.slider,
    animationsLabel,
    animationsToggle,
    languageLabel,
    languageSelect,
    closeButton,
  };
}

function createSliderRow(id: string): {
  row: HTMLDivElement;
  label: HTMLLabelElement;
  value: HTMLSpanElement;
  slider: HTMLInputElement;
} {
  const row = document.createElement('div');
  row.className = 'settings-row settings-slider-row';
  const label = document.createElement('label');
  label.htmlFor = id;
  const value = document.createElement('span');
  value.className = 'settings-volume-value';
  const slider = document.createElement('input');
  slider.id = id;
  slider.className = 'settings-slider';
  slider.type = 'range';
  slider.min = '0';
  slider.max = '100';
  slider.step = '1';

  row.append(label, value, slider);
  return { row, label, value, slider };
}

function createLanguageOption(value: GameLanguage, label: string): HTMLOptionElement {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = label;
  return option;
}

function connectMenuEvents(elements: SettingsMenuElements): void {
  function openPanel(): void {
    elements.panel.classList.add('is-open');
  }

  function closePanel(): void {
    elements.panel.classList.remove('is-open');
  }

  function closePanelWhenBackdropIsClicked(event: MouseEvent): void {
    if (event.target === elements.panel) {
      closePanel();
    }
  }

  function updateEffectsVolume(): void {
    updateGameSettings({ effectsVolume: elements.effectsSlider.valueAsNumber / 100 });
  }

  function updateMusicVolume(): void {
    updateGameSettings({ musicVolume: elements.musicSlider.valueAsNumber / 100 });
  }

  function toggleAnimations(): void {
    updateGameSettings({ animationsEnabled: !getGameSettings().animationsEnabled });
  }

  function updateLanguage(): void {
    const language = elements.languageSelect.value;

    if (language !== 'th' && language !== 'en') {
      return;
    }

    updateGameSettings({ language });
  }

  elements.openButton.addEventListener('click', openPanel);
  elements.closeButton.addEventListener('click', closePanel);
  elements.panel.addEventListener('click', closePanelWhenBackdropIsClicked);
  elements.effectsSlider.addEventListener('input', updateEffectsVolume);
  elements.musicSlider.addEventListener('input', updateMusicVolume);
  elements.animationsToggle.addEventListener('click', toggleAnimations);
  elements.languageSelect.addEventListener('change', updateLanguage);
}

import texts from './texts.json';
import { getGameSettings } from '../../shared/settings/gameSettings';

export type ActTexts = (typeof texts)['th'];

/** Returns the currently selected language for this Act. */
export function getActTexts(): ActTexts {
  return texts[getGameSettings().language];
}

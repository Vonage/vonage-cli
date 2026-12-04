import { getSettings, saveSettingsFile, setSetting } from '../utils/settings.js';

export const setSettings = ({ key, value }) => {
  setSetting(key, value === 'on');
  saveSettingsFile();

  return {
    key,
    value,
    settings: getSettings(),
  };
};

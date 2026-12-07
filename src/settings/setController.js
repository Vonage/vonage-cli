import { setSettings } from './setModel.js';
import { SettingsSetView } from './settingsView.js';

export const setSettingsController = (argv) => {
  console.info(`Updating global CLI setting ${argv.key}`);
  return new SettingsSetView(setSettings(argv));
};

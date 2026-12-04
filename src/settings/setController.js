import { setSettings } from './setModel.js';
import { SettingsSetView } from './view.js';

export const setSettingsController = (argv) => {
  console.info(`Updating global CLI setting ${argv.key}`);
  return new SettingsSetView(setSettings(argv));
};

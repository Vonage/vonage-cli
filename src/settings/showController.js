import { showSettings } from './showModel.js';
import { SettingsShowView } from './settingsView.js';

export const showSettingsController = () => {
  console.info('Displaying global CLI settings');
  return new SettingsShowView(showSettings());
};

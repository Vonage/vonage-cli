import { getSettings } from '../utils/settings.js';
import { getSharedConfig } from '../middleware/config.js';

export const showSettings = () => ({
  settings: getSettings(),
  settingsFile: getSharedConfig().settingsFile,
});

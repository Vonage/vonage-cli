import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { showSettingsController } from '../../settings/showController.js';

export const command = 'show';

export const desc = 'Show the global CLI settings';

export const builder = (yargs) => yargs
  .options({ json, yaml })
  .example(
    dumpCommand('vonage settings show'),
    'Show the current CLI settings',
  );

export const handler = withView(showSettingsController);

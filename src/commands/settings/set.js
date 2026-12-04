import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { setSettingsController } from '../../settings/setController.js';

const settingKeys = [
  'color',
  'emoji',
  'redact',
];

export const command = 'set <key> <value>';

export const desc = 'Set a global CLI setting';

export const builder = (yargs) => yargs
  .positional('key', {
    describe: 'The setting to update',
    choices: settingKeys,
    type: 'string',
  })
  .positional('value', {
    describe: 'The value to store',
    choices: ['on', 'off'],
    type: 'string',
  })
  .options({ json, yaml })
  .example(
    dumpCommand('vonage settings set color off'),
    'Turn color output off by default',
  )
  .example(
    dumpCommand('vonage settings set redact on'),
    'Keep redaction enabled by default',
  );

export const handler = withView(setSettingsController);

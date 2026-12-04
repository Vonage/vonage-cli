import { coerceKey } from '../../utils/coerceKey.js';
import { apiKey, apiSecret } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { interactive, json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { updateApplicationController } from '../../apps/applicationController.js';

export const command = 'update <id>';

export const desc = 'Update an application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'The ID of the application to update',
    },
  ).options({
    'name': {
      describe: 'The name you want to give the application',
      type: 'string',
      group: 'Update Application',
    },
    'improve-ai': {
      describe: 'Allow Vonage to improve AI models by using your data',
      type: 'boolean',
      group: 'Update Application',
    },
    'public-key-file': {
      describe: 'Path to a public key file you want to use for this application',
      type: 'string',
      group: 'Update Application',
      coerce: coerceKey('public'),
    },
    'api-key': apiKey,
    'api-secret': apiSecret,
    'json': json,
    'yaml': yaml,
    'interactive': interactive,
  })
  .example(
    dumpCommand('vonage apps update <id> [--name <name>]'),
    'Update an application name',
  );
/* node:coverage enable */

export const handler = withView(updateApplicationController);

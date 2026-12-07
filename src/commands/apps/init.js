import { apiKey, apiSecret } from '../../credentialFlags.js';
import { json, yaml, force, interactive } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { initApplicationController } from '../../apps/applicationController.js';

export const command = 'init';

export const desc = 'Interactively create a new application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'force': force,
    'json': json,
    'yaml': yaml,
    'interactive': interactive,
  })
  .example(
    dumpCommand('vonage apps init'),
    'Create a new application interactively',
  );
/* node:coverage enable */

export const handler = withView(initApplicationController);

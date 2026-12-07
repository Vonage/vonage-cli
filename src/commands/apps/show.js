import { apiKey, apiSecret } from '../../credentialFlags.js';
import { json, yaml, interactive } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { showApplicationController } from '../../apps/applicationController.js';

export const command = 'show <id>';

export const desc = 'Get information for an application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'The ID of the application to show',
    },
  )
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'yaml': yaml,
    'json': json,
    'interactive': interactive,
  })
  .example(
    dumpCommand('vonage apps show <id>'),
    'Show application details',
  );
/* node:coverage enable */

export const handler = withView(showApplicationController);

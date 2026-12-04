import { force, interactive, json, yaml } from '../../commonFlags.js';
import { apiKey, apiSecret } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { deleteApplicationController } from '../../apps/applicationController.js';

export const command = 'delete <id>';

export const desc = 'Delete application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'The ID of the application to delete',
    },
  ).options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    force: force,
    json,
    yaml,
    interactive,
  })
  .example(
    dumpCommand('vonage apps delete <id>'),
    'Delete an application',
  );
/* node:coverage enable */

export const handler = withView(deleteApplicationController);

import { capabilities } from '../../../apps/capabilities.js';
import { apiKey, apiSecret } from '../../../credentialFlags.js';
import { dumpCommand } from '../../../ux/dump.js';
import { force, interactive, json, yaml } from '../../../commonFlags.js';
import { withView } from '../../../mvc/handler.js';
import { removeCapabilityController } from '../../../apps/capabilities/controller.js';

export const command = 'rm <id> <which>';

export const description = 'Remove a capability from an application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'force': force,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities rm <id> <which>'),
    'Remove a capability from an application',
  )
  .positional(
    'which',
    {
      describe: 'Capability to remove',
      choices: capabilities,
      demandOption: true
    },
  )
  .positional(
    'id',
    {
      type: 'string',
      describe: 'The application ID',
      demandOption: true
    },
  );
/* node:coverage enable */

export const handler = withView(removeCapabilityController);

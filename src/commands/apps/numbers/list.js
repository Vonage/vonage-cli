import { apiKey, apiSecret } from '../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../commonFlags.js';
import { dumpCommand } from '../../../ux/dump.js';
import { withView } from '../../../mvc/handler.js';
import { listNumbersController } from '../../../apps/numbers/applicationNumberController.js';

export const command = 'list <id>';

export const desc = 'Show all numbers linked to an application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'Application ID',
    },
  )
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'yaml': yaml,
    'json': json,
    'interactive': interactive,
    'fail': {
      describe: 'Fail when there are numbers linked to the application but the application does not have messages or voice capabilities',
      type: 'boolean',
    },
  })
  .example(
    dumpCommand('vonage apps numbers list <id>'),
    'List numbers linked to an application',
  )
  .epilogue(['The --fail flag will cause the command to exit with 15 code if the application does not have the voice or messages capability enabled.'].join('\n'));
/* node:coverage enable */

export const handler = withView(listNumbersController);

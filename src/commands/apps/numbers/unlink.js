import { apiKey, apiSecret } from '../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../commonFlags.js';
import { dumpCommand } from '../../../ux/dump.js';
import { withView } from '../../../mvc/handler.js';
import { unlinkNumberController } from '../../../apps/numbers/applicationNumberController.js';

export const command = 'unlink <id> [msisdn]';

export const desc = 'Unlink a number from an application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'Application ID',
    },
  )
  .positional(
    'msisdn',
    {
      describe: 'The number to unlink from the application',
    },
  )
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'yaml': yaml,
    'json': json,
    'interactive': interactive,
  })
  .check(({ interactive: isInteractive, msisdn }) => {
    if (!isInteractive && msisdn === undefined) {
      throw new Error('Missing required argument: msisdn');
    }
    return true;
  })
  .example(
    dumpCommand('vonage apps numbers unlink <id> <msisdn>'),
    'Unlink a number from an application',
  );
/* node:coverage enable */

export const handler = withView(unlinkNumberController);

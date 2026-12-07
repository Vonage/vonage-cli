import { apiKey, apiSecret } from '../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../commonFlags.js';
import { dumpCommand } from '../../../ux/dump.js';
import { withView } from '../../../mvc/handler.js';
import { linkNumberController } from '../../../apps/numbers/applicationNumberController.js';

export const command = 'link <id> [msisdn]';

export const desc = 'Link a number to an application';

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
      describe: 'The number to link to the application',
      type: 'string',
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
    dumpCommand('vonage apps numbers link <id> <msisdn>'),
    'Link a number to an application',
  );
/* node:coverage enable */

export const handler = withView(linkNumberController);

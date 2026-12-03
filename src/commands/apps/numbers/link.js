import { apiKey, apiSecret } from '../../../credentialFlags.js';
import { json, yaml } from '../../../commonFlags.js';
import { dumpCommand } from '../../../ux/dump.js';
import { withView } from '../../../mvc/handler.js';
import { linkNumberController } from '../../../apps/numbers/controller.js';

export const command = 'link <id> <msisdn>';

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
  })
  .example(
    dumpCommand('vonage apps numbers link <id> <msisdn>'),
    'Link a number to an application',
  );
/* node:coverage enable */

export const handler = withView(linkNumberController);

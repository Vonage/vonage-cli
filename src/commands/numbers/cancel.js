import { countryFlag } from '../../ux/locale.js';
import { dumpCommand } from '../../ux/dump.js';

import { apiKey, apiSecret } from '../../credentialFlags.js';
import { force, json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { cancelNumberController } from '../../numbers/numberController.js';

const flags = {
  'api-key': apiKey,
  'api-secret': apiSecret,
  'force': force,
  'json': json,
  'yaml': yaml,
};

export { flags };

export const command = 'cancel <country> <msisdn>';

export const desc = 'Cancel a number';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional('country', {
    ...countryFlag,
    group: 'Numbers',
  })
  .positional('msisdn', {
    describe: 'The number you want to purchase',
    type: 'string',
    group: 'Numbers',
  })
  .options(flags)
  .example(
    dumpCommand('vonage numbers cancel <country> <msisdn>'),
    'Cancel an owned number',
  );
/* node:coverage enable */

export const handler = withView(cancelNumberController);

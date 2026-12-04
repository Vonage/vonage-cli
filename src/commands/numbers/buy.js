import { countryFlag } from '../../ux/locale.js';
import { dumpCommand } from '../../ux/dump.js';

import { apiKey, apiSecret } from '../../credentialFlags.js';
import { yaml, json, force } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { buyNumberController } from '../../numbers/numberController.js';

const flags = {
  'target-api-key': {
    describe: 'Purchase this number for a sub account',
    group: 'Numbers',
  },
  'api-key': apiKey,
  'api-secret': apiSecret,
  'force': force,
  'yaml': yaml,
  'json': json,
};

export { flags };

export const command = 'buy <country> <msisdn>';

export const desc = 'Purchase a number';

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
    dumpCommand('vonage numbers buy <country> <msisdn>'),
    'Buy a number',
  )
  .epilogue(`To search for a number to purchase, use ${dumpCommand('vonage numbers search')}.`);
/* node:coverage enable */

export const handler = withView(buyNumberController);

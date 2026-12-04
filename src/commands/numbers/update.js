import { coerceUrl } from '../../utils/coerceUrl.js';
import { dumpCommand } from '../../ux/dump.js';

import { apiKey, apiSecret } from '../../credentialFlags.js';
import { force, json, yaml } from '../../commonFlags.js';
import { countryFlag } from '../../ux/locale.js';
import { withView } from '../../mvc/handler.js';
import { updateNumberController } from '../../numbers/numberController.js';

const flags = {
  'voice-callback-value': {
    describe: 'A SIP URI or telephone number',
    group: 'Voice callback',
  },
  'voice-status-callback': {
    describe: 'A webhook URI for Vonage to send a request to when a call ends',
    coerce: coerceUrl('voice-status-callback'),
    group: 'Voice callback',
  },
  'voice-callback-type': {
    describe: 'A value to send in the callback request',
    choices: ['app', 'sip', 'tel'],
    group: 'Voice callback',
  },
  'api-key': apiKey,
  'api-secret': apiSecret,
  force,
  json,
  yaml,
};

export { flags };

export const command = 'update <country> <msisdn>';

export const desc = 'Update a number';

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
    dumpCommand('vonage numbers update <country> <msisdn> [--voice-callback-type <type>]'),
    'Update a number',
  )
  .epilogue('It is better to use application webhooks as they offer more flexibility and control over the number\'s behavior.');
/* node:coverage enable */

export const handler = withView(updateNumberController);

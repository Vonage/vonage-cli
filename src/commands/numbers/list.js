import { apiKey, apiSecret } from '../../credentialFlags.js';
import { coerceNumber } from '../../utils/coerceNumber.js';

import { countryFlag } from '../../ux/locale.js';

import { dumpCommand } from '../../ux/dump.js';
import { yaml, json, interactive } from '../../commonFlags.js';
import { searchPatterns } from '../../numbers/loadOwnedNumbersFromSDK.js';
import { withView } from '../../mvc/handler.js';
import { listNumbersController } from '../../numbers/numberController.js';

const flags = {
  country: {
    ...countryFlag,
    group: 'Numbers',
  },
  pattern: {
    describe: `The number pattern you want to search for. Use in conjunction with ${dumpCommand('--search-pattern')}`,
    group: 'Numbers',
  },
  'search-pattern': {
    describe: 'The strategy you want to use for matching',
    choices: Object.keys(searchPatterns),
    default: 'contains',
    group: 'Numbers',
  },
  limit: {
    describe: 'The maximum number of numbers to return',
    coerce: coerceNumber('limit', { min: 1 }),
    group: 'Numbers',
  },
  'api-key': apiKey,
  'api-secret': apiSecret,
  yaml,
  json,
  interactive,
};

export { flags };

export const command = 'list';

export const desc = 'List all numbers that you own';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .options(flags)
  .example(
    dumpCommand('vonage numbers list [--country <code>]'),
    'List owned numbers',
  )
  .epilogue(`To list numbers that are linked to an application, use ${dumpCommand('vonage apps numbers list <id>')}.`);
/* node:coverage enable */

export const handler = withView(listNumbersController);

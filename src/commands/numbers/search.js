import { dumpCommand } from '../../ux/dump.js';

import { apiKey, apiSecret } from '../../credentialFlags.js';
import { yaml, json, interactive } from '../../commonFlags.js';


import { countryFlag } from '../../ux/locale.js';
import { coerceNumber } from '../../utils/coerceNumber.js';
import { featureFlag } from '../../numbers/features.js';
import { typeFlag } from '../../numbers/types.js';
import { searchPatterns } from '../../numbers/loadOwnedNumbersFromSDK.js';
import { withView } from '../../mvc/handler.js';
import { searchNumbersController } from '../../numbers/numberController.js';

export const command = 'search <country>';

export const desc = 'Search for numbers for purchase';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional('country', countryFlag)
  .options({
    pattern: {
      describe: `The number pattern you want to search for. Use in conjunction with ${dumpCommand('--search-pattern')}`,
      group: 'Numbers',
    },
    features: {
      ...featureFlag,
      group: 'Numbers',
    },
    'search-pattern': {
      describe: 'The strategy you want to use for matching',
      choices: Object.keys(searchPatterns),
      default: 'contains',
      group: 'Numbers',
    },
    page: {
      describe: 'The page of results to return',
      default: 1,
      coerce: coerceNumber('page', { min: 1 }),
      group: 'Numbers',
    },
    type: {
      ...typeFlag,
      group: 'Numbers',
    },
    limit: {
      describe: 'How many to search for',
      default: 10,
      coerce: coerceNumber('limit', { min: 1, max: 100 }),
      group: 'Numbers',
    },
    'api-key': apiKey,
    'api-secret': apiSecret,
    yaml,
    json,
    interactive,
  })
  .example(
    dumpCommand('vonage numbers search <country> [--pattern <pattern>]'),
    'Search for numbers to buy',
  );
/* node:coverage enable */

export const handler = withView(searchNumbersController);

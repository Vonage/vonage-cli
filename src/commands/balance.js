import { apiKey, apiSecret } from '../credentialFlags.js';
import { json, yaml } from '../commonFlags.js';
import { dumpCommand } from '../ux/dump.js';
import { withView } from '../mvc/handler.js';
import { balanceController } from '../balance/balanceController.js';

export const command = 'balance';

export const desc = 'Check your account balance';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'yaml': yaml,
    'json': json,
  })
  .example(
    dumpCommand('vonage balance'),
    'Show your account balance',
  );
/* node:coverage enable */

export const handler = withView(balanceController);

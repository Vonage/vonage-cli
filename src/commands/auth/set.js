import { apiKey, apiSecret, appId, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { setAuthController } from '../../auth/authController.js';

export const command = 'set';

export const description = 'Set authentication information';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  'local': {
    describe: 'Save local configuration only',
    type: 'boolean',
  },
})
  .options({
    'appId': appId,
    'privateKey': privateKey,
    'apiKey': apiKey,
    'apiSecret': apiSecret,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage auth set --api-key <api-key> --api-secret <api-secret> [--app-id <id>] [--private-key <path>]'),
    'Set authentication values',
  )
  .demandOption(['api-key', 'api-secret']);
/* node:coverage enable */

export const handler = withView(setAuthController);

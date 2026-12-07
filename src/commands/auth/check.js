import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { checkAuthController } from '../../auth/authController.js';

export const command = 'check';

export const description = 'Checks Vonage credentials';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  'local': {
    describe: 'Use local configuration',
    type: 'boolean',
    default: false,
  },
  'show-all': {
    describe: 'Show the non-redacted private key and API secret',
    type: 'boolean',
    default: false,
  },
  json,
  yaml,
})
  .example(
    dumpCommand('vonage auth check'),
    'Check the global configuration',
  )
  .example(
    dumpCommand('vonage auth check [--local]'),
    'Check the local configuration',
  )
  .epilogue([`By default, the global configuration is checked. Use the ${dumpCommand('--local')} flag to check the local configuration.`].join('\n'));
/* node:coverage enable */

export const handler = withView(checkAuthController);

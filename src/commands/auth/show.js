import { dumpCommand } from '../../ux/dump.js';
import { json, yaml as yamlFlag } from '../../commonFlags.js';
import { configLoadingHelp } from '../../middleware/config.js';
import { withView } from '../../mvc/handler.js';
import { showAuthController } from '../../auth/authController.js';

const showFlags = {
  'show-all': {
    describe: 'Shows the non redacted private key and API secret',
    type: 'boolean',
    default: false,
    group: 'Output:',
  },
  'yaml': yamlFlag,
  'json': json,
};

export const flags = showFlags;

export const command = 'show';

export const description = ['Show configured Vonage API authentication information'].join('\n');

/* node:coverage disable */
export const builder = (yargs) => yargs.options(showFlags)
  .example(
    dumpCommand('vonage auth show [--show-all]'),
    'Show configured authentication details',
  )
  .epilogue([
    '',
    `This will display (and validate) the configured API key, API secret, private key, and application ID the Vonage CLI will use when making calls. The API secret and private key will be redacted (unless using ${dumpCommand('--json')} or ${dumpCommand('--yaml')}). Use the ${dumpCommand('--show-all')} flag to display them. `,
    '',
    ...configLoadingHelp(),

  ].join('\n'));
/* node:coverage enable */

export const handler = withView(showAuthController);

import chalk from 'chalk';
import { dumpCommand } from '../../ux/dump.js';
import { coerceKey } from '../../utils/coerceKey.js';
import { apiKey, apiSecret } from '../../credentialFlags.js';
import { json, yaml, force, interactive } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { createApplicationController } from '../../apps/applicationController.js';

export const command = 'create <name>';

export const desc = 'Create a new application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'name',
    {
      describe: 'The name you want to give the application',
    },
  ).options({
    'improve-ai': {
      describe: 'Allow Vonage to improve AI models by using your data',
      type: 'boolean',
      default: false,
      group: 'Create Application',
    },
    'private-key-file': {
      describe: 'Path where you want to save the private key file',
      default: process.cwd() + '/private.key',
      type: 'string',
      group: 'Create Application',
    },
    'public-key-file': {
      describe: 'Path to a public key file you want to use for this application',
      type: 'string',
      group: 'Create Application',
      coerce: coerceKey('public'),
    },
    'api-key': apiKey,
    'api-secret': apiSecret,
    'force': force,
    'json': json,
    'yaml': yaml,
    'interactive': interactive,
  })
  .example(
    dumpCommand('vonage apps create <name>'),
    'Create a new application',
  )
  .example(
    dumpCommand('vonage apps create <name> [--public-key <path>]'),
    'Create a new application with a public key',
  )
  .epilogue([
    `After creating the application, you can use ${dumpCommand('vonage apps capabilities')} to manage the capabilities.`,
    `${chalk.bold('Note:')} The private key is only shown once and cannot be retrieved later. You will have to use ${dumpCommand('vonage apps update')} to generate a new private key.`,
  ].join('\n'));
/* node:coverage enable */

export const handler = withView(createApplicationController);

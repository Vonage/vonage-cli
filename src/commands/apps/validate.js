import { apiKey, apiSecret, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { interactive, json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { validateApplicationController } from '../../apps/applicationController.js';

const flagGroup = 'Application Validation';

export const description = 'Validate an application';
export const command = 'validate <id>';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'The ID of the application to validate',
    },
  )
  .options({
    'private-key-file': {
      ...privateKey,
      describe: 'Validate this private key is paired with the application',
    },
    'messages': {
      describe: 'Confrim the application has the messages capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'voice': {
      describe: 'Confrim the application has the voice capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'rtc': {
      describe: 'Confrim the application has the RTC capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'video': {
      describe: 'Confrim the application has the video capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'network': {
      describe: 'Confrim the application has the Netwokr APIs capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'verify': {
      describe: 'Confrim the application has the Verify capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'vbc': {
      describe: 'Confrim the application has the VBC capability enabled',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'all': {
      describe: 'Confrim the application has all capabilities',
      type: 'boolean',
      default: false,
      group: flagGroup,
    },
    'linked-numbers': {
      describe: 'Validate the application has these numbers linked',
      type: 'string',
      group: flagGroup,
      coerce: (numbers) => numbers.split(','),
    },
    'api-key': apiKey,
    'api-secret': apiSecret,
    json,
    yaml,
    interactive,
  })
  .epilogue([
    'The validate command checks an application for the following (at least one check must be provided:',
    '  1. The application has the correct public key by matching it with the private key provided',
    '  2. The application has the specified capabilities',
    '  3. The application has the specified linked numbers',
    '',
    'This command will exit with the following codes:',
    '  Exit 10 if the private key does not match the public key',
    '  Exit 5 will be returned if the application is missing any of the specified capabilities',
    '  Exit 2 will be returned if the application is missing any of the specified linked numbers',
    '  Exit 15 will be returned if the application is missing messages or voice capabilities and has numbers linked to it',
  ].join('\n'))
  .example(
    dumpCommand('vonage apps validate <id> [--private-key <path>]'),
    'Validate application has the correct private key',
  )
  .example(
    dumpCommand('vonage apps validate <id> [--messages] [--voice]'),
    'Validate application has messages and voice capabilities',
  )
  .example(
    dumpCommand('vonage apps validate <id> [--linked-numbers <msisdn>,<msisdn>]'),
    'Validate application has the specified linked numbers',
  );
/* node:coverage enable */

export const handler = withView(validateApplicationController);

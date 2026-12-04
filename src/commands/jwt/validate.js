import { dumpCommand } from '../../ux/dump.js';
import { jwtFlags } from './create.js';
import { appId, privateKey } from '../../credentialFlags.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { validateJWTController } from '../../jwt/jwtController.js';

export const command = 'validate <token>';

export const description = 'Validate a JWT token.';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  sub: jwtFlags.sub,
  acl: jwtFlags.acl,
  'app-id': appId,
  'private-key': privateKey,
  json,
  yaml,
})
  .epilogue([
    'By default, the private key and application id from the config will be used',
    `Use ${dumpCommand('vonage auth show')} check what those values are.`,
    '',
    `If you want to validate a token with a different private key or application id, you can use the ${dumpCommand('--private-key')} and ${dumpCommand('--app-id')} flags to overwrite.`,
  ].join('\n'))
  .example(
    dumpCommand('vonage jwt validate <token>'),
    'Validate a token using the configured private key and application id',
  )
  .example(
    dumpCommand('vonage jwt validate <token> [--app-id <id>] [--private-key <path>]'),
    'Validate a token with a different application id and private key',
  )
  .positional(
    'token',
    {
      describe: 'The JWT token to validate',
    },
  );
/* node:coverage enable */

export const handler = withView(validateJWTController);

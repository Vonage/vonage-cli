import { createRequire } from 'module';
const require = createRequire(import.meta.url);
import { dumpCommand } from '../../ux/dump.js';
import { coerceJSON } from '../../utils/coerceJSON.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { createJWTController } from '../../jwt/jwtController.js';
const schema = require('../../aclSchema.json');
import { appId, privateKey } from '../../credentialFlags.js';

const jwtFlags = {
  exp: {
    number: true,
    describe: 'The timestamp the token expires',
    group: 'JWT Options:',
    coerce: (arg) => parseInt(arg, 10),
  },
  ttl: {
    number: true,
    describe: 'The time to live in seconds',
    group: 'JWT Options:',
    coerce: (arg) => parseInt(arg, 10),
  },
  sub: {
    string: true,
    group: 'JWT Options:',
    describe: 'The subject of the token',
  },
  acl: {
    string: true,
    group: 'JWT Options:',
    describe: 'The access control list for the token',
    coerce: coerceJSON('ACL', schema),
  },
  'app-id': appId,
  'private-key': privateKey,
};

export { jwtFlags };

export const command = 'create';

export const description = 'Create a JWT token for authentication';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  ...jwtFlags,
  json,
  yaml,
})
  .example(
    dumpCommand('vonage jwt create'),
    'Create a token using the configured private key and application id',
  )
  .example(
    dumpCommand('vonage jwt create [--exp <seconds>] [--ttl <seconds>] [--sub <subject>]'),
    'Create a token with custom expiry, TTL, and subject',
  )
  .example(
    dumpCommand('vonage jwt create [--app-id <id>] [--private-key <path>]'),
    'Create a token with a different application id and private key',
  )
  .epilogue([
    '',
    'By default, the private key and application id from the config will be used.',
    `Use ${dumpCommand('vonage auth show')} check what those values are.`,
    '',
    `If you want to create a token with a different private key or application id, you can use the ${dumpCommand('--private-key')} and ${dumpCommand('--app-id')} flags to overwrite.`,
  ].join('\n'));
/* node:coverage enable */

export const handler = withView(createJWTController);

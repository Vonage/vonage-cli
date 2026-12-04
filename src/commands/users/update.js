import { appId, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { updateUserController } from '../../users/userController.js';
import {
  userFlags,
  validateSip,
  normalizeSip,
  validateWss,
  normalizeWss,
} from '../../users/userModel.js';

export { validateSip, normalizeSip, validateWss, normalizeWss };

export const command = 'update <id>';

export const desc = 'Update a user';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional('id', {
    describe: 'User ID',
    type: 'string',
  })
  .options({
    ...userFlags,
    'app-id': appId,
    'private-key': privateKey,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage users update <id> [--name <name>]'),
    'Update a user',
  );
/* node:coverage enable */

export const handler = withView(updateUserController);

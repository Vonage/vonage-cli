import { appId, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { createUserController } from '../../users/userController.js';
import {
  userFlags,
  validateSip,
  normalizeSip,
  validateWss,
  normalizeWss,
} from '../../users/userModel.js';

export { validateSip, normalizeSip, validateWss, normalizeWss, userFlags };

export const command = 'create';

export const desc = 'Create a user';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .options({
    ...userFlags,
    'app-id': appId,
    'private-key': privateKey,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage users create [--name <name>]'),
    'Create a user',
  );
/* node:coverage enable */

export const handler = withView(createUserController);

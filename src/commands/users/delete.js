import { appId, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { deleteUserController } from '../../users/userController.js';

export const command = 'delete <id>';

export const desc = 'Delete a user';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional('id', {
    describe: 'The user ID',
  })
  .options({
    'app-id': appId,
    'private-key': privateKey,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage users delete <id>'),
    'Delete a user',
  );
/* node:coverage enable */

export const handler = withView(deleteUserController);

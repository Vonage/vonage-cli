import { appId, privateKey } from '../../credentialFlags.js';
import { yaml, json } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { showUserController } from '../../users/userController.js';

export const command = 'show <id>';

export const desc = 'Show user';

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
    dumpCommand('vonage users show <id>'),
    'Show a user',
  );
/* node:coverage enable */

export const handler = withView(showUserController);

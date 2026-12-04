import { appId, privateKey } from '../../credentialFlags.js';
import { force, json, yaml } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { deleteConversationController } from '../../conversations/conversationController.js';

export const command = 'delete <id>';

export const desc = 'Delete conversation';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'The conversation ID',
    })
  .options({
    force,
    'app-id': appId,
    'private-key': privateKey,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage conversations delete <id>'),
    'Delete a conversation',
  );
/* node:coverage enable */

export const handler = withView(deleteConversationController);

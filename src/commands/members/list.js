import { conversationIdFlag } from '../../conversations/conversationFlags.js';
import { appId, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { listMembersController } from '../../members/memberController.js';

export const command = 'list <conversation-id>';
export const desc = 'List members';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'conversation-id',
    conversationIdFlag,
  )
  .options({
    'page-size': {
      describe: 'Number of members to return per page',
      default: 100,
    },
    'cursor': {
      describe: 'Cursor for the next page',
    },
    'order': {
      describe: 'Return the members in ascending or descending order.',
      choices: ['asc', 'desc'],
    },
    'app-id': appId,
    'private-key': privateKey,
  })
  .example(
    dumpCommand('vonage members list <conversation-id>'),
    'List members in a conversation',
  );
/* node:coverage enable */

export const handler = withView(listMembersController);

import { appId, privateKey } from '../../credentialFlags.js';
import { json, yaml } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { listConversationsController } from '../../conversations/conversationController.js';

export const command = 'list';

export const desc = 'List conversations';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  'page-size': {
    describe: 'Number of conversations to return per page',
    default: 1,
  },
  cursor: {
    describe: 'Cursor for the next page',
  },
  'app-id': appId,
  'private-key': privateKey,
  json,
  yaml,
})
  .example(
    dumpCommand('vonage conversations list [--page-size <count>]'),
    'List conversations',
  );
/* node:coverage enable */

export const handler = withView(listConversationsController);

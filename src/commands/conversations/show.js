import { appId, privateKey } from '../../credentialFlags.js';
import { json, yaml } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { showConversationController } from '../../conversations/conversationController.js';
import { conversationIdFlag } from '../../conversations/conversationFlags.js';

export const command = 'show <conversation-id>';

export const desc = 'Show conversation';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'conversation-id',
    conversationIdFlag,
  )
  .options({
    'app-id': appId,
    'private-key': privateKey,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage conversations show <conversation-id>'),
    'Show a conversation',
  );
/* node:coverage enable */

export const handler = withView(showConversationController);

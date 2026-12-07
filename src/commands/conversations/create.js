import { appId, privateKey } from '../../credentialFlags.js';
import { force, json, yaml } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { createConversationController } from '../../conversations/conversationController.js';
import { conversationFlags, validateEvents } from '../../conversations/conversationModel.js';

export { validateEvents, conversationFlags };

export const command = 'create';

export const desc = 'Create a conversation';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .options({
    ...conversationFlags,
    'app-id': appId,
    'private-key': privateKey,
    'force': force,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage conversations create [--name <name>]'),
    'Create a conversation',
  );
/* node:coverage enable */

export const handler = withView(createConversationController);

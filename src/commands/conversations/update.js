import { appId, privateKey } from '../../credentialFlags.js';
import { force, json, yaml } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { updateConversationController } from '../../conversations/conversationController.js';
import { conversationFlags, validateEvents } from '../../conversations/conversationModel.js';

export { validateEvents };

export const command = 'update <id>';

export const desc = 'Update conversation';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      describe: 'The id of the conversation to update',
    },
  )
  .options({
    ...conversationFlags,
    'display-name': {
      ...conversationFlags['display-name'],
    },
    'image-url': {
      ...conversationFlags['image-url'],
      coerce: conversationFlags['image-url'].coerce,
    },
    ttl: {
      ...conversationFlags.ttl,
    },
    'custom-data': {
      ...conversationFlags['custom-data'],
      coerce: conversationFlags['custom-data'].coerce,
    },
    'callback-url': {
      ...conversationFlags['callback-url'],
      coerce: conversationFlags['callback-url'].coerce,
    },
    'callback-event-mask': {
      ...conversationFlags['callback-event-mask'],
    },
    'callback-application-id': {
      ...conversationFlags['callback-application-id'],
    },
    'callback-ncco-url': {
      ...conversationFlags['callback-ncco-url'],
      coerce: conversationFlags['callback-ncco-url'].coerce,
    },
    'app-id': appId,
    'private-key': privateKey,
    force,
    json,
    yaml,
  })
  .example(
    dumpCommand('vonage conversations update <id> [--name <name>]'),
    'Update a conversation',
  );
/* node:coverage enable */

export const handler = withView(updateConversationController);

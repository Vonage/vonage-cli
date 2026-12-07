import { appId, privateKey } from '../../credentialFlags.js';
import { conversationIdFlag } from '../../conversations/conversationFlags.js';
import { yaml, json, force } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { updateMemberController } from '../../members/memberController.js';

export const command = 'update <conversation-id> <member-id>';
export const desc = 'Update a member';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'conversation-id',
    conversationIdFlag,
  )
  .positional(
    'member-id',
    {
      describe: 'Member ID',
      type: 'string',
    },
  )
  .options({
    'state:': {
      describe: 'Member state',
      type: 'string',
      choices: ['joined', 'invited'],
      group: 'Member',
    },
    'from': {
      describe: 'The user ID of the member that is causing this update.',
      type: 'string',
      group: 'Member Channel',
    },
    'reason-code': {
      describe: 'The reason code for the update',
      type: 'string',
      group: 'Member',
    },
    'reason-text': {
      describe: 'The reason text for the update',
      type: 'string',
      group: 'Member',
    },
    'yaml': yaml,
    'json': json,
    'force': force,
    'app-id': appId,
    'private-key': privateKey,
  })
  .example(
    dumpCommand('vonage members update <conversation-id> <member-id> [--state <state>]'),
    'Update a conversation member',
  );
/* node:coverage enable */

export const handler = withView(updateMemberController);

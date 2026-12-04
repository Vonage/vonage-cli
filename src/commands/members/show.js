import { appId, privateKey } from '../../credentialFlags.js';
import { conversationIdFlag } from '../../conversations/conversationFlags.js';
import { json, yaml } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { showMemberController } from '../../members/memberController.js';

export const command = 'show <conversation-id> <member-id>';
export const desc = 'Show a member. "me" is not supported as the CLI will automatically generate the JWT token. ';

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
    'json': json,
    'yaml': yaml,
    'app-id': appId,
    'private-key': privateKey,
  })
  .example(
    dumpCommand('vonage members show <conversation-id> <member-id>'),
    'Show a conversation member',
  );
/* node:coverage enable */

export const handler = withView(showMemberController);

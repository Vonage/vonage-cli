import { messageFlags } from '../../../../apps/message.js';
import { dumpCommand } from '../../../../ux/dump.js';
import { apiKey, apiSecret } from '../../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../../commonFlags.js';
import { withView } from '../../../../mvc/handler.js';
import { updateMessagesCapabilityController } from '../../../../apps/capabilities/controller.js';

export const command = '<id> messages';

export const description = 'Update messages capabilities';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'id',
    {
      type: 'string',
      describe: 'The application ID',
    },
  )
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    ...messageFlags,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities update <id> messages [--messages-inbound-url <url>] [--messages-status-url <url>]'),
    'Update messages capability webhooks',
  );
/* node:coverage enable */

export const handler = withView(updateMessagesCapabilityController);

import { voiceFlags } from '../../../../apps/voice.js';
import { dumpCommand } from '../../../../ux/dump.js';
import { apiKey, apiSecret } from '../../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../../commonFlags.js';
import { withView } from '../../../../mvc/handler.js';
import { updateVoiceCapabilityController } from '../../../../apps/capabilities/controller.js';

export const command = '<id> voice';

export const description = 'Update voice capabilities';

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
    ...voiceFlags,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities update <id> voice [--voice-event-url <url>]'),
    'Update voice capability webhooks',
  );
/* node:coverage enable */

export const handler = withView(updateVoiceCapabilityController);

import { rtcFlags } from '../../../../apps/rtc.js';
import { dumpCommand } from '../../../../ux/dump.js';
import { apiKey, apiSecret } from '../../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../../commonFlags.js';
import { withView } from '../../../../mvc/handler.js';
import { updateRTCCapabilityController } from '../../../../apps/capabilities/controller.js';

export const command = '<id> rtc';

export const description = 'Update rtc capabilities';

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
    ...rtcFlags,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities update <id> rtc [--rtc-event-url <url>] [--rtc-event-method <method>]'),
    'Update RTC capability',
  );
/* node:coverage enable */

export const handler = withView(updateRTCCapabilityController);

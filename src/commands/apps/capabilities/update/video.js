import { videoFlags } from '../../../../apps/video.js';
import { dumpCommand } from '../../../../ux/dump.js';
import { apiKey, apiSecret } from '../../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../../commonFlags.js';
import { withView } from '../../../../mvc/handler.js';
import { updateVideoCapabilityController } from '../../../../apps/capabilities/controller.js';

export const command = '<id> video';

export const description = 'Update video capabilities';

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
    ...videoFlags,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities update <id> video [--video-archive-status-url <url>]'),
    'Update video capability webhooks',
  );
/* node:coverage enable */

export const handler = withView(updateVideoCapabilityController);

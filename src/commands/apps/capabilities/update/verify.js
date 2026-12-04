import { verifyFlags } from '../../../../apps/verify.js';
import { dumpCommand } from '../../../../ux/dump.js';
import { apiKey, apiSecret } from '../../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../../commonFlags.js';
import { withView } from '../../../../mvc/handler.js';
import { updateVerifyCapabilityController } from '../../../../apps/capabilities/controller.js';

export const command = '<id> verify';

export const description = 'Update verify capabilities';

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
    ...verifyFlags,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities update <id> verify [--verify-status-url <url>]'),
    'Update verify capability',
  );
/* node:coverage enable */

export const handler = withView(updateVerifyCapabilityController);

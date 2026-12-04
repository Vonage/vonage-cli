import { networkFlags } from '../../../../apps/network.js';
import { dumpCommand } from '../../../../ux/dump.js';
import { apiKey, apiSecret } from '../../../../credentialFlags.js';
import { interactive, json, yaml } from '../../../../commonFlags.js';
import { withView } from '../../../../mvc/handler.js';
import { updateNetworkCapabilityController } from '../../../../apps/capabilities/controller.js';

export const command = '<id> network_apis';

export const description = 'Update network APIs capabilities';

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
    ...networkFlags,
    'interactive': interactive,
    'json': json,
    'yaml': yaml,
  })
  .example(
    dumpCommand('vonage apps capabilities update <id> network_apis [--network-app-id <id>] [--network-redirect-url <url>]'),
    'Update network APIs capability',
  );
/* node:coverage enable */

export const handler = withView(updateNetworkCapabilityController);

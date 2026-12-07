import { apiKey, apiSecret } from '../../credentialFlags.js';
import { force } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { tunnelController } from '../../tunnel/tunnelController.js';

export const command = 'ngrok <id>';

export const desc = 'Open an ngrok tunnel for an application';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional('id', {
    describe: 'The ID of the application',
  })
  .options({
    'api-key': apiKey,
    'api-secret': apiSecret,
    'auth-token': {
      describe: 'Ngrok auth token',
      type: 'string',
      group: 'Ngrok',
    },
    force,
    subdomain: {
      describe: 'Set an ngrok subdomain',
      type: 'string',
      group: 'Ngrok',
    },
    port: {
      describe: 'The port ngrok will forward too',
      type: 'number',
      default: 3000,
      group: 'Ngrok',
    },
    region: {
      choices: ['us', 'eu', 'au', 'ap', 'sa', 'jp', 'in'],
      default: 'us',
      describe: 'One of the ngrok regions',
      group: 'Ngrok',
    },
  })
  .example(
    dumpCommand('vonage tunnel ngrok <id> [--port <port>]'),
    'Open an ngrok tunnel for an application',
  );
/* node:coverage enable */

export const handler = withView(tunnelController);

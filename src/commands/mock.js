import { apiKey, apiSecret } from '../credentialFlags.js';
import { json, yaml, force } from '../commonFlags.js';
import { withView } from '../mvc/handler.js';
import { mockController } from '../mock/mockController.js';

export const command = 'mock <api>';

export const desc = 'Launch a mock server for Vonage APIs using Prism';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional('api', {
    describe: 'The API to mock',
    choices: ['sms'],
    type: 'string',
  })
  .options({
    port: {
      describe: 'Port to run the mock server on',
      type: 'number',
      default: 4010,
      group: 'Mock Server',
    },
    host: {
      describe: 'Host to bind the mock server to',
      type: 'string',
      default: 'localhost',
      group: 'Mock Server',
    },
    'download-only': {
      describe: 'Only download the OpenAPI spec without starting the server',
      type: 'boolean',
      default: false,
      group: 'Mock Server',
    },
    latest: {
      describe: 'Force re-download of the OpenAPI spec even if it already exists',
      type: 'boolean',
      default: false,
      group: 'Mock Server',
    },
    'api-key': apiKey,
    'api-secret': apiSecret,
    force,
    json,
    yaml,
  })
  .example(
    'vonage mock <api>',
    'Start a mock server for the SMS API on port 4010',
  )
  .example(
    'vonage mock <api> [--port <port>]',
    'Start a mock server on a specific port',
  )
  .example(
    'vonage mock <api> [--download-only]',
    'Download the SMS API spec without starting the server',
  )
  .example(
    'vonage mock <api> [--latest]',
    'Force re-download the latest SMS API spec and start the server',
  );
/* node:coverage enable */

export const handler = withView(mockController);

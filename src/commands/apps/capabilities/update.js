import { dumpCommand } from '../../../ux/dump.js';
import { withView } from '../../../mvc/handler.js';
import { updateCapabilityController } from '../../../apps/capabilities/controller.js';

export const command = 'update <id> <which>';

export const description = 'Update application capabilities';

/* node:coverage disable */
export const builder = (yargs) => yargs.commandDir('update')
  .positional(
    'id',
    {
      type: 'string',
      describe: 'The application ID',
    },
  )
  .positional(
    'which',
    {
      type: 'string',
      describe: 'The capability to update',
      demandOption: true
    },
  )
  .example(
    dumpCommand('vonage apps capabilities update <id> <which>'),
    'Update an application capability',
  );
/* node:coverage enable */

export const handler = withView(updateCapabilityController);

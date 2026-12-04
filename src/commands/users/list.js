import { appId, privateKey } from '../../credentialFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { json, yaml } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { listUsersController } from '../../users/userController.js';

export const command = 'list';

export const desc = 'List users';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  'page-size': {
    describe: 'Number of users to return per page',
    default: 100,
    group: 'Paging',
  },
  cursor: {
    describe: 'Cursor for the next page',
    group: 'Paging',
  },
  sort: {
    describe: 'Sort users by name in ascending or descending order',
    choices: ['ASC', 'DESC'],
    group: 'Paging',
  },
  name: {
    describe: 'Filter by user name',
    group: 'User',
  },
  'app-id': appId,
  'private-key': privateKey,
  json,
  yaml,
})
  .epilogue([
    'Since there can be a larg nubmer of users, this command will prompt you to continue paging through the users.',
    `You can use the ${dumpCommand('--page-size')} flag to control the number of users returned per page.`,
  ].join(' '))
  .example(
    dumpCommand('vonage users list'),
    'List a page of users',
  );
/* node:coverage enable */

export const handler = withView(listUsersController);

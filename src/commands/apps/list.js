import snakecase from 'snakecase';
import { capabilities } from '../../apps/capabilities.js';
import { apiSecret, apiKey } from '../../credentialFlags.js';
import { json as jsonFlag, yaml as yamlFlag } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { withView } from '../../mvc/handler.js';
import { listApplicationsController } from '../../apps/applicationController.js';

const coerceCapability = (capability) => {
  let operation = 'eq';
  let checkCapabilities = [capability.toLowerCase()];

  if (capability.includes(',')) {
    checkCapabilities = capability.split(',').map((value) => value.trim().toLowerCase());
  }

  if (capability.includes('+')) {
    operation = 'and';
    checkCapabilities = capability.split('+').map((value) => value.trim().toLowerCase());
  }

  const validCheckCapabilities = checkCapabilities.every((value) => capabilities.includes(value));
  if (!validCheckCapabilities) {
    throw new Error(`Invalid capability. Only: ${capabilities.map(snakecase).join(', ')} are allowed`);
  }

  return [operation, checkCapabilities];
};

const flags = {
  'app-name': {
    describe: 'Filter by application name',
    group: 'Applications',
  },
  'capability': {
    describe: 'Filter by capability (comma separated for OR, plus separated for AND)',
    group: 'Applications',
    coerce: coerceCapability,
  },
};

export { coerceCapability };
export { flags };

export const command = 'list';
export const desc = 'List applications';

/* node:coverage disable */
export const builder = (yargs) => yargs.options({
  'api-key': apiKey,
  'api-secret': apiSecret,
  'json': jsonFlag,
  'yaml': yamlFlag,
  'interactive': {
    alias: 'i',
    describe: 'Interactively browse and manage applications',
    type: 'boolean',
    conflicts: ['json', 'yaml'],
    group: 'UX',
  },
  ...flags,
})
  .example(
    dumpCommand('vonage apps list'),
    'List all applications',
  )
  .example(
    dumpCommand('vonage apps list [--app-name <name>]'),
    'List applications that match a name',
  )
  .example(
    dumpCommand('vonage apps list [--capability <capability>+<capability>]'),
    'List applications that have all specified capabilities',
  )
  .example(
    dumpCommand('vonage apps list [--capability <capability>,<capability>]'),
    'List applications that have any specified capability',
  );
/* node:coverage enable */

export const handler = withView(listApplicationsController);

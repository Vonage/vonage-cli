import yaml from 'yaml';
import { sdkError } from '../../utils/sdkError.js';
import { spinner } from '../../ux/spinner.js';
import snakecase from 'snakecase';
import { Client } from '@vonage/server-client';
import { listApplications } from '../../apps/display.js';
import { capabilities, getAppCapabilities } from '../../apps/capabilities.js';
import { apiSecret, apiKey } from '../../credentialFlags.js';
import { json as jsonFlag, yaml as yamlFlag } from '../../commonFlags.js';
import { dumpCommand } from '../../ux/dump.js';
import { interactiveListApplications } from '../../apps/interactive.js';

const coerceCapability = (capability) => {
  // Determine if we are looking for a single capability, multiple
  // capabilities with an OR, or multiple capabilities with an AND
  let operation = 'eq';
  let checkCapabilities = [capability.toLowerCase()];

  if (capability.includes(',')) {
    checkCapabilities = capability.split(',').map((capability) => capability.trim().toLowerCase());
  }

  if (capability.includes('+')) {
    operation = 'and';
    checkCapabilities = capability.split('+').map((capability) => capability.trim().toLowerCase());
  }

  // Check that the list of capabilities is valid
  const validCheckCapabilities = checkCapabilities.every((capability) => capabilities.includes(capability));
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

const matchCapability = (app, [operation, capabilities]) => {
  const appCapabilities = getAppCapabilities(app);

  switch (operation) {
    case 'eq':
      return capabilities.some((capability) => appCapabilities.includes(capability));
    case 'and':
      return capabilities.every((capability) => appCapabilities.includes(capability))
        && capabilities.length === appCapabilities.length;
  }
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

export const handler = async (argv) => {
  console.info('Listing applications');

  const { SDK } = argv;
  let apps = [];

  const { stop, fail } = spinner({
    message: 'Loading applications...',
  });

  try {
    let stopped = false;

    // Load in all applications
    for await (const result of SDK.applications.listAllApplications()) {
      !stopped && stop('✅ Loading applications... Done');
      !stopped && console.log('');
      stopped = true;
      apps.push(Client.transformers.snakeCaseObjectKeys(result, true, false));
    }
  } catch (error) {
    fail();
    sdkError(error);
    return;
  }

  if (argv.appName) {
    apps = apps.filter((app) => app.name.match(new RegExp(argv.appName, 'i')));
  }

  if (argv.capability) {
    apps = apps.filter((app) => matchCapability(app, argv.capability));
  }

  if (argv.yaml) {
    console.log(yaml.stringify(apps, null, 2));
    return;
  }

  if (argv.json) {
    console.log(JSON.stringify(apps, null, 2));
    return;
  }

  console.debug(`Found ${apps.length} applications`);

  if (apps.length === 0) {
    console.log('No applications found');
    return;
  }

  if (argv.interactive) {
    await interactiveListApplications(apps, argv);
    return;
  }

  listApplications(apps);
};

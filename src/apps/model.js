import { Client } from '@vonage/server-client';
import { confirm } from '../ux/confirm.js';
import { prompt } from '../ux/prompts.js';
import { promptApplicationCapabilities } from './prompts/capabilities.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import * as fs from '../utils/fs.js';
import { overwriteWithNewLine } from '../ux/clear.js';
import { EOL } from 'os';
import chalk from 'chalk';
import { spinner } from '../ux/spinner.js';
import { sdkError } from '../utils/sdkError.js';
import { capabilities, getAppCapabilities } from './capabilities.js';
import { validateApplicationKey } from '../utils/validateSDKAuth.js';
import { loadOwnedNumbersFromSDK } from '../numbers/loadOwnedNumbersFromSDK.js';

export const createApplication = async (argv) => {
  const appData = {
    name: argv.name,
    privacy: {
      improveAI: argv.improveAi,
    },
    keys: {
      publicKey: argv.publicKeyFile,
    },
  };

  const application = await makeSDKCall(
    argv.SDK.applications.createApplication.bind(argv.SDK.applications),
    'Creating Application',
    appData,
  );

  let dumpPrivateKey = false;
  try {
    if (argv.privateKeyFile) {
      process.stderr.write('Saving private key ...');
      await fs.writeFile(argv.privateKeyFile, application.keys.privateKey);
      process.stderr.write('\rSaving private key ... Done!\n');
    }
  } catch (error) {
    dumpPrivateKey = true;
    console.debug(error.name);
    switch (error.name) {
      case 'UserDeclinedError':
        process.stderr.write('\rSaving private key ... User declined\n');
        break;
      default:
        process.stderr.write('\rSaving private key ... Failed\n');
        console.error('Error saving private key:', error);
    }
  }

  return { application, dumpPrivateKey };
};

export const deleteApplication = async (argv) => {
  const application = await makeSDKCall(
    argv.SDK.applications.getApplication.bind(argv.SDK.applications),
    'Fetching Application',
    argv.id,
  );

  const okToDelete = await confirm(`Delete application ${application.name} (${application.id})?`);
  if (!okToDelete) {
    return { application, deleted: false };
  }

  await makeSDKCall(
    argv.SDK.applications.deleteApplication.bind(argv.SDK.applications),
    'Deleting application',
    argv.id,
  );

  return { application, deleted: true };
};

export const initApplication = async (argv) => {
  const appData = {
    name: await prompt(
      'Enter the name of the application:',
      { required: true },
    ),
    privacy: {
      improveAi: await confirm(
        'Do you want to allow Vonage to use this application for AI training [y/n]?',
        { defaultResponse: false },
      ),
    },
    capabilities: {},
  };

  process.stderr.write(EOL);
  process.stderr.write(chalk.underline('Application Capabilities'));
  appData.capabilities = await promptApplicationCapabilities();

  console.info('Creating application');
  console.debug('New Application', appData);
  const application = await makeSDKCall(
    argv.SDK.applications.createApplication.bind(argv.SDK.applications),
    'Creating Application',
    appData,
  );

  try {
    process.stderr.write(EOL);
    process.stderr.write('Saving private key ...');
    await fs.writeFile(`${argv.config.localConfigPath}/private.key`, application.keys.privateKey);
    overwriteWithNewLine('Saving private key ... Done!');
    process.stderr.write(EOL);
  } catch (error) {
    console.debug(error.name);
    switch (error.name) {
      case 'UserDeclinedError':
        overwriteWithNewLine('Saving private key ... User declined');
        break;
      default:
        overwriteWithNewLine('Saving private key ... Failed');
        console.error('Error saving private key:', error);
    }
  }

  console.info('Creating local config file');
  const newAuthInformation = {
    ...argv.config.global,
    'appId': application.id,
    'privateKey': application.keys.privateKey,
  };

  console.debug('New Config', newAuthInformation);
  try {
    console.info('Saving local config');
    process.stderr.write('Saving local config ...');
    await fs.writeJSONFile(
      argv.config.localConfigFile,
      newAuthInformation,
      `Configuration file ${argv.config.localConfigFile} already exists. Overwrite?`,
    );
    overwriteWithNewLine('Saving local config ... Done!');
    console.info('Config file saved');
  } catch (error) {
    console.error('Failed to save new configuration', error);
  }

  return { application };
};

export const listApplications = async (argv) => {
  let apps = [];
  const { stop, fail } = spinner({ message: 'Loading applications...' });

  try {
    let stopped = false;
    for await (const result of argv.SDK.applications.listAllApplications()) {
      if (!stopped) {
        stop('✅ Loading applications... Done');
        console.log('');
        stopped = true;
      }
      apps.push(Client.transformers.snakeCaseObjectKeys(result, true, false));
    }
  } catch (error) {
    fail();
    await sdkError(error);
    return { apps, failed: true };
  }

  if (argv.appName) {
    apps = apps.filter((app) => app.name.match(new RegExp(argv.appName, 'i')));
  }

  if (argv.capability) {
    apps = apps.filter((app) => matchCapability(app, argv.capability));
  }

  return { apps };
};

export const getApplication = (argv) => makeSDKCall(
  argv.SDK.applications.getApplication.bind(argv.SDK.applications),
  'Fetching Application',
  argv.id,
).then((application) => ({ application }));

export const updateApplication = async (argv) => {
  const application = await makeSDKCall(
    argv.SDK.applications.getApplication.bind(argv.SDK.applications),
    'Fetching Application',
    argv.id,
  );

  let changed = false;
  if (argv.name !== undefined && argv.name !== application.name) {
    console.debug('Updating name');
    application.name = argv.name;
    changed = true;
  }

  if (argv.improveAi !== undefined && argv.improveAi !== application.privacy.improveAi) {
    console.debug(`Updating improveAI from ${application.privacy.improveAi} to ${argv.improveAi}`);
    application.privacy.improveAi = argv.improveAi;
    changed = true;
  }

  if (argv.publicKeyFile !== undefined && argv.publicKeyFile !== application.keys.publicKey) {
    console.debug('Updating publicKey');
    application.keys.publicKey = argv.publicKeyFile;
    changed = true;
  }

  if (changed) {
    console.debug('Changes detected applying updates');
    await makeSDKCall(
      argv.SDK.applications.updateApplication.bind(argv.SDK.applications),
      'Updating Application',
      application,
    );
  }

  return { application, changed };
};

const matchCapability = (app, [operation, capabilityList]) => {
  const appCapabilities = getAppCapabilities(app);
  switch (operation) {
    case 'eq':
      return capabilityList.some((capability) => appCapabilities.includes(capability));
    case 'and':
      return capabilityList.every((capability) => appCapabilities.includes(capability))
        && capabilityList.length === appCapabilities.length;
  }
};

export const validateApplication = async (argv) => {
  const application = await makeSDKCall(
    argv.SDK.applications.getApplication.bind(argv.SDK.applications),
    'Fetching Application',
    argv.id,
  );

  const { numbers } = await loadOwnedNumbersFromSDK(argv.SDK, {
    appId: application.id,
    message: `Fetching numbers linked to application: ${application.name}`,
    all: true,
  });
  const appNumbers = numbers?.map(({ msisdn }) => msisdn);

  let numbersOk = true;
  const linkedNumberResults = [];
  if (argv.linkedNumbers) {
    console.info('Fetching numbers linked to application');
    console.debug('Application numbers', appNumbers);
    numbersOk = argv.linkedNumbers.every((number) => {
      const valid = appNumbers.includes(number);
      linkedNumberResults.push({ number, valid });
      return valid;
    });
  }

  let correctPublicKey = true;
  if (argv.privateKeyFile) {
    console.info('Validating public key');
    correctPublicKey = validateApplicationKey(application, argv.privateKeyFile);
  }

  const appCapabilities = getAppCapabilities(application);
  console.debug('Application capabilities', appCapabilities);
  const capabilitiesToValidate = capabilities.filter((capability) => argv.all
    || argv[capability]
    || (capability === 'network_apis' && argv.network));
  console.debug(`Validating capabilities [${capabilitiesToValidate}]`);

  const capabilityResults = capabilitiesToValidate.map((capability) => ({
    capability,
    valid: appCapabilities.includes(capability === 'network_apis' ? 'network' : capability),
  }));

  let failure;
  if (!correctPublicKey) {
    failure = { message: 'Application has incorrect public key', exitCode: 10 };
  } else if (capabilityResults.some(({ valid }) => !valid)) {
    failure = { message: 'Application is missing capabilities', exitCode: 5 };
  } else if (!numbersOk) {
    failure = { message: 'Application is missing linked numbers', exitCode: 2 };
  } else if (argv.linkedNumbers
    && !(appCapabilities.includes('messages') || appCapabilities.includes('voice'))) {
    failure = {
      message: 'Application has numbers linked but is missing messages or voice capabilities',
      exitCode: 15,
    };
  }

  return {
    application,
    linkedNumberResults,
    correctPublicKey,
    privateKeyProvided: Boolean(argv.privateKeyFile),
    capabilityResults,
    failure,
  };
};

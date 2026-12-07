import { confirm } from '../ux/confirm.js';
import { prompt } from '../ux/prompts.js';
import { coerceKey } from '../utils/coerceKey.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import {
  createApplication,
  getApplication,
  initApplication,
  validateApplication,
} from './applicationModel.js';

export const updateApplicationInteractive = async (SDK, original, application) => {
  if (JSON.stringify(original) === JSON.stringify(application)) {
    return application;
  }

  await makeSDKCall(
    SDK.applications.updateApplication.bind(SDK.applications),
    'Updating Application',
    application,
  );

  return application;
};

export const deleteApplicationInteractive = async (SDK, application) => {
  const confirmed = await confirm(`Delete application ${application.name} (${application.id})?`);
  if (!confirmed) {
    return false;
  }

  await makeSDKCall(
    SDK.applications.deleteApplication.bind(SDK.applications),
    'Deleting application',
    application.id,
  );

  return true;
};

/**
 * Collect the options that are not available as command-line values when the
 * create command is run interactively, then use the regular model to create
 * and save the application.
 */
export const createApplicationInteractive = async (argv) => {
  const name = argv.name || await prompt('Enter the name of the application:', { required: true });
  const improveAi = await confirm(
    'Do you want to allow Vonage to use this application for AI training [y/n]?',
    { defaultResponse: Boolean(argv.improveAi) },
  );

  let publicKeyFile = argv.publicKeyFile;
  if (publicKeyFile === undefined) {
    const publicKeyPath = await prompt(
      'Path to the public key file (leave blank to generate one):',
    );
    if (publicKeyPath) {
      publicKeyFile = coerceKey('public')(publicKeyPath);
    }
  }

  return createApplication({
    ...argv,
    name,
    improveAi,
    publicKeyFile,
  });
};

// init already owns its complete interactive prompt and file-writing flow.
export const initApplicationInteractive = (argv) => initApplication(argv);

export const showApplicationInteractive = (argv) => getApplication(argv);

export const updateApplicationInteractiveCommand = (argv) => getApplication(argv);

export const deleteApplicationInteractiveCommand = (argv) => getApplication(argv);

export const validateApplicationInteractive = (argv) => validateApplication(argv);

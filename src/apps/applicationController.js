import chalk from 'chalk';
import { ExitException } from '../mvc/exitException.js';
import {
  createApplication,
  deleteApplication,
  getApplication,
  initApplication,
  listApplications,
  updateApplication,
  validateApplication,
} from './applicationModel.js';
import {
  deleteApplicationInteractiveCommand,
  showApplicationInteractive,
  updateApplicationInteractiveCommand,
  validateApplicationInteractive,
} from './interactiveModel.js';
import {
  ApplicationCreateView,
  ApplicationDeleteView,
  ApplicationInitView,
  ApplicationListView,
  ApplicationShowView,
  ApplicationUpdateView,
  ApplicationValidateView,
} from './applicationView.js';
import {
  ApplicationCreateInteractiveView,
  ApplicationDeleteInteractiveView,
  ApplicationInitInteractiveView,
  ApplicationShowInteractiveView,
  ApplicationUpdateInteractiveView,
  ApplicationValidateInteractiveView,
} from './interactiveView.js';

export const createApplicationController = async (argv) => {
  console.info('Creating new application');
  if (argv.interactive) {
    return new ApplicationCreateInteractiveView(argv);
  }
  return new ApplicationCreateView(await createApplication(argv));
};

export const deleteApplicationController = async (argv) => {
  console.info(`Deleting application: ${argv.id}`);
  if (argv.interactive) {
    return new ApplicationDeleteInteractiveView(
      await deleteApplicationInteractiveCommand(argv),
      argv,
    );
  }
  return new ApplicationDeleteView(await deleteApplication(argv));
};

export const initApplicationController = async (argv) => {
  console.info('Interactively creating application');
  process.stderr.write(chalk.underline('Create a new application'));
  if (argv.interactive) {
    return new ApplicationInitInteractiveView(argv);
  }
  return new ApplicationInitView(await initApplication(argv));
};

export const listApplicationsController = async (argv) => {
  console.info('Listing applications');
  return new ApplicationListView(await listApplications(argv), argv);
};

export const showApplicationController = async (argv) => {
  console.info(`Show information for application ${argv.id}`);
  if (argv.interactive) {
    return new ApplicationShowInteractiveView(await showApplicationInteractive(argv));
  }
  return new ApplicationShowView(await getApplication(argv));
};

export const updateApplicationController = async (argv) => {
  console.info(`Updating application: ${argv.id}`);
  if (argv.interactive) {
    return new ApplicationUpdateInteractiveView(
      await updateApplicationInteractiveCommand(argv),
      argv,
    );
  }
  return new ApplicationUpdateView(await updateApplication(argv));
};

export const validateApplicationController = async (argv) => {
  console.info(`Validating application ${argv.id}`);
  const result = argv.interactive
    ? await validateApplicationInteractive(argv)
    : await validateApplication(argv);
  const view = argv.interactive
    ? new ApplicationValidateInteractiveView(result)
    : new ApplicationValidateView(result);
  if (result.failure) {
    throw new ExitException('', result.failure.exitCode, false, view);
  }
  return view;
};

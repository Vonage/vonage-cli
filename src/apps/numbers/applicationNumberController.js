import { ExitException } from '../../mvc/exitException.js';
import { linkNumber, listNumbers, unlinkNumber } from './applicationNumberModel.js';
import {
  AppNumberLinkView,
  AppNumberListView,
  AppNumberUnlinkView,
} from './applicationNumberView.js';
import {
  AppNumberLinkInteractiveView,
  AppNumberListInteractiveView,
  AppNumberUnlinkInteractiveView,
} from './interactiveView.js';

export const linkNumberController = async (argv) => {
  const requestedMsisdn = argv.msisdn === undefined ? '' : String(argv.msisdn);
  console.info(`Linking number ${requestedMsisdn} to application ${argv.id}`);

  if (argv.interactive) {
    return new AppNumberLinkInteractiveView(argv);
  }

  const result = await linkNumber(argv);
  const view = result.failure ? undefined : new AppNumberLinkView(result);

  if (result.failure) {
    throw new ExitException(result.failure.message || '', result.failure.exitCode, false);
  }

  return view;
};

export const listNumbersController = async (argv) => {
  console.info(`Listing numbers linked to application ${argv.id}`);
  const result = await listNumbers(argv);
  const view = argv.interactive
    ? new AppNumberListInteractiveView(result, argv)
    : new AppNumberListView(result);

  if (result.failure) {
    throw new ExitException('', result.failure.exitCode, false, view);
  }

  return view;
};

export const unlinkNumberController = async (argv) => {
  console.info(`Unlinking number ${argv.msisdn || ''} to application ${argv.id}`);

  if (argv.interactive) {
    return new AppNumberUnlinkInteractiveView(argv);
  }

  return new AppNumberUnlinkView(await unlinkNumber(argv));
};

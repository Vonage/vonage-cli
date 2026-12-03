import { ExitException } from '../../mvc/exitException.js';
import { linkNumber, listNumbers, unlinkNumber } from './model.js';
import {
  AppNumberLinkView,
  AppNumberListView,
  AppNumberUnlinkView,
} from './view.js';

export const linkNumberController = async (argv) => {
  const requestedMsisdn = String(argv.msisdn);
  console.info(`Linking number ${requestedMsisdn} to application ${argv.id}`);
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
  const view = new AppNumberListView(result);

  if (result.failure) {
    throw new ExitException('', result.failure.exitCode, false, view);
  }

  return view;
};

export const unlinkNumberController = async (argv) => {
  console.info(`Unlinking number ${argv.msisdn} to application ${argv.id}`);
  return new AppNumberUnlinkView(await unlinkNumber(argv));
};

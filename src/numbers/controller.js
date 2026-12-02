import { ExitException } from '../mvc/exitException.js';
import { listNumbers, searchNumbers, buyNumber, cancelNumber, updateNumber } from './model.js';
import {
  NumbersListView,
  NumbersSearchView,
  NumberBuyView,
  NumberCancelView,
  NumberUpdateView,
} from './view.js';

const throwFailure = (result, view) => {
  if (result.failure) {
    throw new ExitException(result.failure.message, result.failure.exitCode, false, view);
  }

  return view;
};

export const listNumbersController = async (argv) => {
  console.info('Listing owned numbers');
  return new NumbersListView(await listNumbers(argv));
};

export const searchNumbersController = async (argv) => {
  console.info('Search for numbers');
  console.debug(argv.features);
  return new NumbersSearchView(await searchNumbers(argv));
};

export const buyNumberController = async (argv) => {
  console.info('Purchase a number');
  const result = await buyNumber(argv);
  return throwFailure(result, result.number ? new NumberBuyView(result) : undefined);
};

export const cancelNumberController = async (argv) => {
  console.info('Cancelling number');
  const result = await cancelNumber(argv);
  if (result.cancelled) {
    console.info(`Number ${result.number.msisdn} has been cancelled`);
  }
  return throwFailure(result, result.number ? new NumberCancelView(result) : undefined);
};

export const updateNumberController = async (argv) => {
  console.info('Listing owned numbers');
  const result = await updateNumber(argv);
  return throwFailure(result, result.number ? new NumberUpdateView(result) : undefined);
};

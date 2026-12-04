import { ExitException } from '../mvc/exitException.js';
import { listNumbers, searchNumbers, buyNumber, cancelNumber, updateNumber } from './numberModel.js';
import { InteractiveNumbersView } from './interactiveView.js';
import {
  NumbersListView,
  NumbersSearchView,
  NumberBuyView,
  NumberCancelView,
  NumberUpdateView,
} from './numberView.js';

const throwFailure = (result, view) => {
  if (result.failure) {
    throw new ExitException(result.failure.message, result.failure.exitCode, false, view);
  }

  return view;
};

export const listNumbersController = async (argv) => {
  console.info('Listing owned numbers');
  const result = await listNumbers(argv);
  return argv.interactive
    ? new InteractiveNumbersView(result, argv, 'owned')
    : new NumbersListView(result);
};

export const searchNumbersController = async (argv) => {
  console.info('Search for numbers');
  console.debug(argv.features);
  const result = await searchNumbers(argv);
  return argv.interactive
    ? new InteractiveNumbersView(result, argv, 'search')
    : new NumbersSearchView(result);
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

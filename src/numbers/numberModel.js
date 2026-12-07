import { confirm } from '../ux/confirm.js';
import { displayCurrency } from '../ux/locale.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import { loadOwnedNumbersFromSDK, searchPatterns } from './loadOwnedNumbersFromSDK.js';

export const listNumbers = (argv) => loadOwnedNumbersFromSDK(
  argv.SDK,
  {
    msisdn: argv.pattern,
    searchPattern: argv.searchPattern,
    country: argv.country,
    limit: argv.limit,
    size: 100,
    all: true,
  },
).then((result) => ({
  ...result,
  country: argv.country,
  pattern: argv.pattern,
  searchPattern: argv.searchPattern,
}));

export const searchNumbers = (argv) => makeSDKCall(
  argv.SDK.numbers.getAvailableNumbers.bind(argv.SDK.numbers),
  'Searching for numbers',
  {
    type: argv.type,
    pattern: argv.pattern,
    searchPattern: searchPatterns[argv.searchPattern],
    country: argv.country,
    features: argv.features?.join(','),
    size: argv.limit,
    index: argv.page,
  },
).then(({ count, numbers }) => ({
  count: count || 0,
  numbers: numbers || [],
  country: argv.country,
  type: argv.type,
  pattern: argv.pattern,
  searchPattern: argv.searchPattern,
  features: argv.features,
}));

export const buyNumber = async (argv) => {
  const { numbers } = await makeSDKCall(
    argv.SDK.numbers.getAvailableNumbers.bind(argv.SDK.numbers),
    'Searching for numbers',
    {
      pattern: argv.msisdn,
      searchPattern: 1,
      country: argv.country,
      size: 1,
    },
  );

  const number = numbers ? numbers[0] : undefined;
  if (!number) {
    return {
      failure: {
        message: `The number ${argv.msisdn} is no longer available for purchase`,
        exitCode: 44,
      },
    };
  }

  const confirmed = await confirm(`Are you sure you want to purchase the number ${number.msisdn} for ${displayCurrency(number.cost)}?`);
  if (!confirmed) {
    return { number, aborted: true };
  }

  await makeSDKCall(
    argv.SDK.numbers.buyNumber.bind(argv.SDK.numbers),
    'Purchasing number',
    {
      country: argv.country,
      msisdn: argv.msisdn,
    },
  );

  return { number };
};

const findOwnedNumber = async (argv, action) => {
  const { numbers } = await loadOwnedNumbersFromSDK(
    argv.SDK,
    {
      message: `Searching for number to ${action}`,
      msisdn: argv.msisdn,
      searchPattern: 'contains',
      country: argv.country,
      limit: 1,
      size: 1,
    },
  );

  return numbers[0];
};

export const cancelNumber = async (argv) => {
  const number = await findOwnedNumber(argv, 'cancel');
  if (!number) {
    return {
      failure: {
        message: 'Number not found. Are you sure you own this number?\nYou can run vonage numbers list to see your owned numbers',
        exitCode: 44,
      },
    };
  }

  if (!await confirm(`Are you sure you want to cancel ${number.msisdn}?`)) {
    return { number, cancelled: false };
  }

  await makeSDKCall(
    argv.SDK.numbers.cancelNumber.bind(argv.SDK.numbers),
    'Cancelling number',
    {
      country: argv.country,
      msisdn: number.msisdn,
    },
  );

  return { number, cancelled: true };
};

export const updateNumber = async (argv) => {
  const number = await findOwnedNumber(argv, 'update');
  if (!number) {
    return {
      failure: {
        message: 'Number not found. Are you sure you own this number?\nYou can run vonage numbers list to see your owned numbers',
        exitCode: 44,
      },
    };
  }

  number.voiceCallbackType = argv.voiceCallbackType;
  number.voiceCallbackValue = argv.voiceCallbackValue;
  number.voiceStatusCallback = argv.voiceStatusCallback;

  await makeSDKCall(
    argv.SDK.numbers.updateNumber.bind(argv.SDK.numbers),
    'Updating number',
    number,
  );

  return { number, updated: true };
};

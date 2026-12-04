import { loadOwnedNumbersFromSDK } from '../../numbers/loadOwnedNumbersFromSDK.js';
import { makeSDKCall } from '../../utils/makeSDKCall.js';
import { confirm } from '../../ux/confirm.js';
import { getAppCapabilities } from '../capabilities.js';

const getApplication = (argv) => makeSDKCall(
  argv.SDK.applications.getApplication.bind(argv.SDK.applications),
  'Fetching Application',
  argv.id,
);

export const linkNumber = async (argv) => {
  const requestedMsisdn = String(argv.msisdn);
  const application = await getApplication(argv);
  const numbers = await loadOwnedNumbersFromSDK(argv.SDK, {
    msisdn: requestedMsisdn,
  });
  const number = (numbers.numbers || []).find(
    (ownedNumber) => ownedNumber.msisdn === requestedMsisdn,
  );

  if (!number) {
    return {
      failure: {
        message: 'Number not found',
        exitCode: 20,
      },
    };
  }

  console.debug('Current number properties:', number);

  let userConfirmedUpdate = true;
  if (number.appId && number.appId !== application.id) {
    console.log('');
    userConfirmedUpdate = await confirm(`Number is already linked to application [${number.appId}]. Do you want to continue?`);
  }

  console.log('');

  if (!userConfirmedUpdate) {
    return { aborted: true };
  }

  if (number.appId === application.id) {
    return { alreadyLinked: true, number };
  }

  console.info('Linking number to application');
  const updateResult = await makeSDKCall(
    argv.SDK.numbers.updateNumber.bind(argv.SDK.numbers),
    'Linking number',
    {
      ...number,
      appId: argv.id,
    },
  );

  if (!updateResult) {
    return { failure: { exitCode: 99 } };
  }

  if (updateResult.errorCode !== '200') {
    return {
      failure: {
        message: updateResult.errorCodeLabel || 'Unable to link number',
        exitCode: 99,
      },
    };
  }

  const linkedNumbers = await loadOwnedNumbersFromSDK(argv.SDK, {
    appId: argv.id,
    msisdn: requestedMsisdn,
    size: 100,
    all: true,
  });
  const linkedNumber = (linkedNumbers.numbers || []).find(
    (ownedNumber) => ownedNumber.msisdn === requestedMsisdn && ownedNumber.appId === argv.id,
  );

  if (!linkedNumber) {
    return {
      failure: {
        message: 'Number was not linked to the application',
        exitCode: 99,
      },
    };
  }

  return { linkedNumber };
};

export const listNumbers = async (argv) => {
  const application = await getApplication(argv);
  const result = await loadOwnedNumbersFromSDK(argv.SDK, {
    appId: argv.id,
    message: `Fetching numbers linked to application ${application?.name}`,
    size: 100,
    all: true,
  }) || {};
  const totalNumbers = result.totalNumbers || 0;
  const numbers = result.numbers || [];
  console.debug('Numbers:', numbers);
  const appCapabilities = getAppCapabilities(application);
  const missingCapabilities = numbers.length > 0
    && !(appCapabilities.includes('messages') || appCapabilities.includes('voice'));

  return {
    application,
    totalNumbers,
    numbers,
    missingCapabilities,
    failure: argv.fail && !argv.json && !argv.yaml && missingCapabilities
      ? {
        message: 'This application does not have the voice or messages capability enabled',
        exitCode: 1,
      }
      : undefined,
  };
};

export const unlinkNumber = async (argv) => {
  const application = await getApplication(argv);
  const numbers = await loadOwnedNumbersFromSDK(argv.SDK, {
    msisdn: argv.msisdn,
  });
  const number = numbers?.numbers?.[0];

  if (!number) {
    return { status: 'notFound' };
  }

  console.debug('Current number properties:', number);

  if (!number.appId) {
    return { status: 'notLinked' };
  }

  if (number.appId !== argv.id) {
    return { status: 'wrongApplication' };
  }

  const userConfirmedUnlink = await confirm(`Are you sure you want to unlink ${argv.msisdn} from ${application.name}?`);
  console.log('');

  if (!userConfirmedUnlink) {
    return { status: 'aborted' };
  }

  console.info('Unlinking number to application');
  number.appId = null;

  // eslint-disable-next-line no-unused-vars
  const { appId, ...numberWithoutAppId } = number;

  await makeSDKCall(
    argv.SDK.numbers.updateNumber.bind(argv.SDK.numbers),
    'Unlinking number',
    numberWithoutAppId,
  );

  return { status: 'unlinked', number: numberWithoutAppId };
};

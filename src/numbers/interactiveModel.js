import { confirm } from '../ux/confirm.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import { displayCurrency } from '../ux/locale.js';

export const updateNumberInteractive = async (SDK, number, changes) => {
  const updated = {
    ...number,
    ...changes,
  };

  if (!await confirm(`Update ${number.msisdn}?`)) {
    return number;
  }

  await makeSDKCall(
    SDK.numbers.updateNumber.bind(SDK.numbers),
    'Updating number',
    updated,
  );

  return updated;
};

export const cancelNumberInteractive = async (SDK, number) => {
  if (!await confirm(`Are you sure you want to cancel ${number.msisdn}?`)) {
    return { number, cancelled: false };
  }

  await makeSDKCall(
    SDK.numbers.cancelNumber.bind(SDK.numbers),
    'Cancelling number',
    {
      country: number.country,
      msisdn: number.msisdn,
    },
  );

  return { number, cancelled: true };
};

export const buyNumberInteractive = async (SDK, number) => {
  if (!await confirm(`Are you sure you want to purchase ${number.msisdn} for ${displayCurrency(number.cost)}?`)) {
    return { number, purchased: false };
  }

  await makeSDKCall(
    SDK.numbers.buyNumber.bind(SDK.numbers),
    'Purchasing number',
    {
      country: number.country,
      msisdn: number.msisdn,
    },
  );

  return { number, purchased: true };
};

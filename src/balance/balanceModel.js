import { makeSDKCall } from '../utils/makeSDKCall.js';

export const getBalance = (SDK) => makeSDKCall(
  SDK.accounts.getBalance.bind(SDK.accounts),
  'Checking account balance',
);

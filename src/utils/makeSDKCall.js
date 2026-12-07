import { spinner } from '../ux/spinner.js';
import { sdkError } from '../utils/sdkError.js';

export const makeSDKCall = async (sdk, methodName, loadingMessage, ...params) => {
  const sdkFn = sdk[methodName];
  console.debug(`Calling SDK function ${sdkFn.name}`);
  const { stop: loadStop, fail: loadFail } = spinner({ message: loadingMessage });
  try {
    const result = await sdkFn.apply(sdk, params);
    console.debug('SDK function result', result);
    loadStop();
    return result;
  } catch (error) {
    loadFail();
    await sdkError(error);
    return;
  }
};

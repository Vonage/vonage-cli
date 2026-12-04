import { confirm } from '../../ux/confirm.js';
import { getAppCapabilities } from '../capabilities.js';
import { makeSDKCall } from '../../utils/makeSDKCall.js';
import { updateMessages as updateMessagesCapability } from '../message.js';
import { updateNetwork as updateNetworkCapability } from '../network.js';
import { updateRTC as updateRtcCapability } from '../rtc.js';
import { updateVerify as updateVerifyCapability } from '../verify.js';
import { updateVideo as updateVideoCapability } from '../video.js';
import { updateVoice as updateVoiceCapability } from '../voice.js';

const getApplication = (argv) => makeSDKCall(
  argv.SDK.applications.getApplication.bind(argv.SDK.applications),
  'Fetching Application',
  argv.id,
);

const updateCapability = async (argv, capability, update, flags = argv) => {
  const application = await getApplication(argv);

  console.debug(`Loaded application ${application.name} (${application.id})`);
  if (capability === 'messages' && !application.capabilities) {
    application.capabilities = {};
  }
  await update(application, flags);

  await makeSDKCall(
    argv.SDK.applications.updateApplication.bind(argv.SDK.applications),
    `Adding ${argv.which || capability} capability to application ${argv.id}`,
    application,
  );

  return { application };
};

export const updateMessages = (argv) => updateCapability(argv, 'messages', updateMessagesCapability);
export const updateNetworkApis = (argv) => updateCapability(argv, 'network_apis', updateNetworkCapability);
export const updateRtc = (argv) => updateCapability(argv, 'rtc', updateRtcCapability);
export const updateVerify = (argv) => updateCapability(argv, 'verify', updateVerifyCapability);
export const updateVideo = (argv) => updateCapability(argv, 'video', updateVideoCapability);
export const updateVoice = (argv) => updateCapability(argv, 'voice', updateVoiceCapability);

export const removeCapability = async (argv) => {
  const application = await getApplication(argv);
  console.log('');
  const capabilityCount = getAppCapabilities(application).length;

  console.debug(`Loaded application ${application.name} (${application.id})`);
  console.debug(`Current capabilities: ${capabilityCount}`);

  if (capabilityCount < 1) {
    return {
      application,
      removed: false,
      noCapabilities: true,
    };
  }

  const confirmed = await confirm(
    `Remove ${argv.capabilityLabel} capability from ${application.name} (${application.id})?`,
  );
  console.log('');

  if (confirmed) {
    application.capabilities[argv.which === 'network_apis' ? 'networkApis' : argv.which] = undefined;
    await makeSDKCall(
      argv.SDK.applications.updateApplication.bind(argv.SDK.applications),
      `Removing ${argv.which} capability from application ${argv.id}`,
      application,
    );
  }

  return {
    application,
    removed: confirmed,
    noCapabilities: false,
  };
};

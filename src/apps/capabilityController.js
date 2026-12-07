import { ExitException } from '../mvc/exitException.js';
import { capabilityLabels } from './capabilities.js';
import { removeCapability } from './capabilities/capabilityModel.js';
import { removeCapabilityInteractive } from './capabilities/interactiveModel.js';
import { CapabilityInteractiveView, CapabilityRemoveInteractiveView } from './capabilities/interactiveView.js';
import { CapabilityRemoveView } from './capabilities/capabilityView.js';
import { update as updateMessages } from './capabilities/messages/messagesModel.js';
import { MessagesCapabilityView } from './capabilities/messages/messagesView.js';
import { update as updateNetworkApis } from './capabilities/networkApis/networkApisModel.js';
import { NetworkApisCapabilityView } from './capabilities/networkApis/networkApisView.js';
import { update as updateRtc } from './capabilities/rtc/rtcModel.js';
import { RtcCapabilityView } from './capabilities/rtc/rtcView.js';
import { update as updateVerify } from './capabilities/verify/verifyModel.js';
import { VerifyCapabilityView } from './capabilities/verify/verifyView.js';
import { update as updateVideo } from './capabilities/video/videoModel.js';
import { VideoCapabilityView } from './capabilities/video/videoView.js';
import { update as updateVoice } from './capabilities/voice/voiceModel.js';
import { VoiceCapabilityView } from './capabilities/voice/voiceView.js';

const labels = {
  ...capabilityLabels,
  network_apis: capabilityLabels.networkApis,
};

const updateControllers = {
  messages: [updateMessages, MessagesCapabilityView],
  network_apis: [updateNetworkApis, NetworkApisCapabilityView],
  rtc: [updateRtc, RtcCapabilityView],
  verify: [updateVerify, VerifyCapabilityView],
  video: [updateVideo, VideoCapabilityView],
  voice: [updateVoice, VoiceCapabilityView],
};

const logCapabilityUpdate = (argv) => {
  console.info(`Modifying ${argv.which} capability on application: ${argv.id}`);
};

export const updateCapabilityController = async (argv) => {
  const entry = updateControllers[argv.which];
  if (!entry) {
    throw new ExitException(`Unsupported capability: ${argv.which}`, 1, false);
  }

  logCapabilityUpdate(argv);
  const [model, View] = entry;
  if (argv.interactive) {
    return new CapabilityInteractiveView({}, argv, model);
  }

  return new View(await model(argv));
};

export const removeCapabilityController = async (argv) => {
  const label = labels[argv.which];
  if (!label) {
    throw new ExitException(`Unsupported capability: ${argv.which}`, 1, false);
  }

  console.info(`Removing ${argv.which} capability from application ${argv.id}`);
  const remove = argv.interactive ? removeCapabilityInteractive : removeCapability;
  const result = await remove({ ...argv, capabilityLabel: label });
  result.capabilityLabel = label;
  return argv.interactive
    ? new CapabilityRemoveInteractiveView(result)
    : new CapabilityRemoveView(result);
};

export const updateMessagesCapabilityController = (argv) => updateCapabilityController({ ...argv, which: 'messages' });
export const updateNetworkCapabilityController = (argv) => updateCapabilityController({ ...argv, which: 'network_apis' });
export const updateRTCCapabilityController = (argv) => updateCapabilityController({ ...argv, which: 'rtc' });
export const updateVerifyCapabilityController = (argv) => updateCapabilityController({ ...argv, which: 'verify' });
export const updateVideoCapabilityController = (argv) => updateCapabilityController({ ...argv, which: 'video' });
export const updateVoiceCapabilityController = (argv) => updateCapabilityController({ ...argv, which: 'voice' });

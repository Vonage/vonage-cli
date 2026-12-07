import { promptMessageCapabilities } from '../prompts/capabilities/message.js';
import { promptNetworkCapabilities } from '../prompts/capabilities/network.js';
import { promptRTCCapabilities } from '../prompts/capabilities/rtc.js';
import { promptVerifyCapabilities } from '../prompts/capabilities/verify.js';
import { promptVideoCapabilities } from '../prompts/capabilities/video.js';
import { promptVoiceCapabilities } from '../prompts/capabilities/voice.js';
import { updateCapabilityInteractive } from './interactiveModel.js';
import { CapabilityRemoveView, CapabilityView } from './capabilityView.js';

const prompts = {
  messages: promptMessageCapabilities,
  network_apis: promptNetworkCapabilities,
  rtc: promptRTCCapabilities,
  verify: promptVerifyCapabilities,
  video: promptVideoCapabilities,
  voice: promptVoiceCapabilities,
};

const promptCapability = async (which) => {
  const prompt = prompts[which];
  const result = await prompt();
  return which === 'verify' ? result?.verify || result : result;
};

export class CapabilityInteractiveView extends CapabilityView {
  constructor(result, argv, update) {
    super(result);
    this.argv = argv;
    this.update = update;
  }

  async render() {
    const capability = await promptCapability(this.argv.which);
    this.result = await updateCapabilityInteractive(
      this.argv,
      this.argv.which,
      this.update,
      capability,
    );
    super.render();
  }
}

export class CapabilityRemoveInteractiveView extends CapabilityRemoveView {}

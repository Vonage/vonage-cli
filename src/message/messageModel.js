import { makeSDKCall } from '../utils/makeSDKCall.js';
import { MessageView } from './messageView.js';

export const sendMessage = async (SDK, message) => {
  const result = await makeSDKCall(
    SDK.messages.send.bind(SDK.messages),
    `Sending ${message.channel}:${message.messageType} message to ${message.to}`,
    message,
  );

  if (!result) {
    return new MessageView(result);
  }

  console.info('Message Sent');
  return new MessageView(result);
};

import { removeCapability } from './sharedModel.js';

const webhookFlags = (prefix, flags, webhook, nameOverride) => {
  if (!webhook) {
    return;
  }

  const name = nameOverride || (webhook[0].toUpperCase() + webhook.slice(1));
  if (webhook.address) {
    flags[`${prefix}${name}Url`] = webhook.address;
  }

  if (webhook.secret !== undefined) {
    flags[`${prefix}${name}Secret`] = webhook.secret;
  }
};

const capabilityFlags = {
  messages: (capability = {}) => ({
    messagesInboundUrl: capability.webhooks?.inboundUrl?.address,
    messagesStatusUrl: capability.webhooks?.statusUrl?.address,
    messagesVersion: capability.version,
    messagesAuthenticateMedia: capability.authenticateInboundMedia,
  }),

  network_apis: (capability = {}) => ({
    networkAppId: capability.networkApplicationId,
    networkRedirectUrl: capability.redirectUrl,
  }),

  rtc: (capability = {}) => ({
    rtcEventUrl: capability.webhooks?.eventUrl?.address,
    rtcEventMethod: capability.webhooks?.eventUrl?.httpMethod,
    rtcSignedEvent: capability.signedCallbacks,
    interactive: true,
  }),

  verify: (capability = {}) => ({
    verifyStatusUrl: capability.webhooks?.statusUrl?.address,
  }),

  video: (capability = {}) => {
    const flags = {};
    const webhooks = capability.webhooks || {};

    [
      'archiveStatus',
      'broadcastStatus',
      'captionsStatus',
      'connectionCreated',
      'connectionDestroyed',
      'renderStatus',
      'sipCallCreated',
      'sipCallDestroyed',
      'sipCallMuteForced',
      'sipCallUpdated',
      'streamCreated',
      'streamDestroyed',
    ].forEach((webhook) => webhookFlags(
      'video',
      flags,
      webhooks[webhook],
      webhook[0].toUpperCase() + webhook.slice(1),
    ));

    // The prompt uses the singular form while the API uses captionsStatus.
    webhookFlags('video', flags, webhooks.captionStatus, 'CaptionsStatus');
    return flags;
  },

  voice: (capability = {}) => {
    const flags = {
      voiceSignedCallbacks: capability.signedCallbacks,
      voiceConversationsTtl: capability.conversationsTtl ?? capability.conversationTtl,
      voiceLegPersistenceTime: capability.legPersistenceTime,
      voiceRegion: capability.region,
    };

    const webhooks = capability.webhooks || {};
    const webhookFlagsFor = (key, prefix) => {
      const webhook = webhooks[key];
      if (!webhook) {
        return;
      }

      if (webhook.address) {
        flags[`voice${prefix}Url`] = webhook.address;
      }
      if (webhook.httpMethod || webhook.method) {
        flags[`voice${prefix}Http`] = webhook.httpMethod || webhook.method;
      }
      if (webhook.connectTimeout || webhook.connectionTimeout) {
        flags[`voice${prefix}ConnectionTimeout`] = webhook.connectTimeout || webhook.connectionTimeout;
      }
      if (webhook.socketTimeout) {
        flags[`voice${prefix}SocketTimeout`] = webhook.socketTimeout;
      }
    };

    webhookFlagsFor('eventUrl', 'Event');
    webhookFlagsFor('answerUrl', 'Answer');
    webhookFlagsFor('fallbackAnswerUrl', 'Fallback');
    return flags;
  },
};

export const getCapabilityFlags = (which, capability) => {
  const buildFlags = capabilityFlags[which];
  return buildFlags ? buildFlags(capability) : capability;
};

export const updateCapabilityInteractive = (argv, which, update, capability) =>
  update({
    ...argv,
    ...getCapabilityFlags(which, capability),
  });

export const removeCapabilityInteractive = (argv) => removeCapability(argv);

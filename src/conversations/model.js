import merge from 'deepmerge';
import { suggest } from '@laboralphy/did-you-mean';
import { EventType } from '@vonage/conversations';
import { confirm } from '../ux/confirm.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import { sdkError } from '../utils/sdkError.js';
import { coerceUrl } from '../utils/coerceUrl.js';
import { coerceJSON } from '../utils/coerceJSON.js';
import { conversationSummary } from './display.js';
import { spinner } from '../ux/spinner.js';

export const conversationEvents = Object.values(EventType);

export const conversationFlags = {
  name: {
    type: 'string',
    describe: 'Your internal conversation name. Must be unique. If not supplied a randomly generated name will be used.',
    group: 'Conversation',
  },
  'display-name': {
    type: 'string',
    describe: 'The public facing name of the conversation',
    group: 'Conversation',
  },
  'image-url': {
    type: 'string',
    describe: 'A URL to an image to associate with the conversation',
    group: 'Conversation',
    coerce: coerceUrl('image-url'),
  },
  ttl: {
    type: 'number',
    describe: 'Time to leave. After how many seconds an empty conversation is deleted.',
    group: 'Conversation',
  },
  'phone-number': {
    type: 'string',
    describe: 'The phone number to associate with the conversation',
    group: 'Conversation',
  },
  'custom-data': {
    type: 'string',
    describe: 'Custom data (as JSON) to associate with the conversation',
    group: 'Conversation',
    coerce: coerceJSON('custom-data'),
  },
  'callback-url': {
    type: 'string',
    describe: 'The URL to send conversation events to.',
    group: 'Conversation Callback',
    coerce: coerceUrl('callback-url'),
  },
  'callback-event-mask': {
    type: 'string',
    describe: 'A list of strin detailing the events to send to the callback URL. If not supplied all events will be sent.',
    array: true,
    group: 'Conversation Callback',
  },
  'callback-method': {
    type: 'string',
    describe: 'The HTTP method to use when sending events to the callback URL.',
    group: 'Conversation Callback',
  },
  'callback-application-id': {
    type: 'string',
    describe: 'The application ID that the event is associated with.',
    group: 'Conversation Callback',
  },
  'callback-ncco-url': {
    type: 'string',
    describe: 'The URL to send the NCCO to.',
    group: 'Conversation Callback',
    coerce: coerceUrl('callback-ncco-url'),
  },
};

const suggestEvent = (userEvents) => userEvents.forEach((event) => {
  if (conversationEvents.includes(event)) {
    return;
  }

  console.warn(`Invalid event mask: ${event}`);
  const suggestions = suggest(event, conversationEvents, { count: 1 });
  if (suggestions.length > 0) {
    console.warn(`Did you mean: ${suggestions.join(', ')}?`);
  }
});

export const validateEvents = async (callbackEventMask) => {
  if (
    callbackEventMask
    && !callbackEventMask.every((event) => conversationEvents.includes(event))
  ) {
    console.debug(conversationEvents);
    suggestEvent(callbackEventMask);
    console.log('');
    return await confirm(`Do you want to continue with ${callbackEventMask.length > 1 ? 'these masks' : 'this mask'}?`);
  }
  return true;
};

const buildConversation = (argv) => ({
  name: argv.name,
  displayName: argv.displayName,
  imageUrl: argv.imageUrl,
  properties: {
    ttl: argv.ttl,
    customData: argv.customData,
  },
  numbers: argv.phoneNumber
    ? [
      {
        type: 'phone',
        number: argv.phoneNumber,
      },
    ]
    : undefined,
  callback: {
    url: argv.callbackUrl,
    method: argv.callbackMethod,
    eventMask: argv.callbackEventMask ? argv.callbackEventMask.join(',') : undefined,
    params: {
      applicationId: argv.callbackApplicationId,
      nccoUrl: argv.callbackNccoUrl,
    },
  },
});

export const createConversation = async (argv) => {
  if (!await validateEvents(argv.callbackEventMask)) {
    return { aborted: true };
  }

  const conversation = buildConversation(argv);
  console.debug('Creating conversation', conversation);
  const createdConversation = await makeSDKCall(
    argv.SDK.conversations.createConversation.bind(argv.SDK.conversations),
    'Creating conversation',
    conversation,
  );
  console.debug('Conversation created', createdConversation);

  return { conversation: createdConversation };
};

const updateCallback = ({
  callbackEventMask,
  callbackUrl,
  callbackMethod,
  ...rest
}) => {
  const callback = JSON.parse(JSON.stringify({
    eventMask: callbackEventMask?.join(','),
    method: callbackMethod,
    url: callbackUrl,
    params: updateParams(rest),
  }));

  return Object.keys(callback).length > 0 ? callback : undefined;
};

const updateParams = ({
  callbackApplicationId,
  callbackNccoUrl,
}) => {
  const params = JSON.parse(JSON.stringify({
    applicationId: callbackApplicationId,
    nccoUrl: callbackNccoUrl,
  }));

  return Object.keys(params).length > 0 ? params : undefined;
};

export const updateConversation = async (argv) => {
  if (!await validateEvents(argv.callbackEventMask)) {
    return { aborted: true };
  }

  const conversation = await makeSDKCall(
    argv.SDK.conversations.getConversation.bind(argv.SDK.conversations),
    'Fetching conversation',
    argv.id,
  );

  const conversationToUpdate = {
    id: conversation.id,
    displayName: argv.displayName || conversation.displayName,
    name: argv.name || conversation.name,
    imageUrl: argv.imageUrl || conversation.imageUrl,
    properties: merge(conversation.properties, {
      ttl: argv.ttl || conversation.properties?.ttl,
      customData: argv.customData || conversation.properties?.customData,
    }),
    callback: updateCallback(argv),
  };

  console.debug('Updated conversation', conversationToUpdate);
  const updatedConversation = makeSDKCall(
    argv.SDK.conversations.updateConversation.bind(argv.SDK.conversations),
    'Updating conversation',
    conversationToUpdate,
  );

  return {
    conversation: {
      ...conversation,
      ...updatedConversation,
    },
  };
};

export const showConversation = (argv) => makeSDKCall(
  argv.SDK.conversations.getConversation.bind(argv.SDK.conversations),
  'Fetching conversation',
  argv.conversationId,
).then((conversation) => ({ conversation }));

export const deleteConversation = async (argv) => {
  const conversation = await makeSDKCall(
    argv.SDK.conversations.getConversation.bind(argv.SDK.conversations),
    'Fetching conversation',
    argv.id,
  );
  console.debug('Conversation to delete', conversation);

  if (!await confirm('Are you sure you want to delete this conversation?')) {
    return { deleted: false, conversation };
  }

  await makeSDKCall(
    argv.SDK.conversations.deleteConversation.bind(argv.SDK.conversations),
    'Deleting conversation',
    conversation.id,
  );

  return { deleted: true, conversation };
};

export const listConversations = async (argv) => {
  const pages = [];
  let pageCursor = argv.cursor;
  let okToPage = false;
  let failed = false;

  do {
    console.debug(`Fetching conversations with cursor: ${pageCursor}`);
    const { stop, fail } = spinner({
      message: !okToPage
        ? 'Fetching conversations'
        : 'Fetching more conversations',
    });
    let response;
    try {
      response = await argv.SDK.conversations.getConversationPage({
        pageSize: argv.pageSize,
        cursor: pageCursor,
      });
      stop();
    } catch (error) {
      fail();
      await sdkError(error);
      failed = true;
      break;
    }

    const conversations = response.conversations || [];
    console.debug(`Fetched ${conversations.length} conversations`);
    pages.push({
      conversations,
      summaries: conversations.map(conversationSummary),
    });

    if (conversations.length < 1) {
      continue;
    }

    pageCursor = response.links?.next?.href
      ? new URL(response.links.next.href).searchParams.get('cursor')
      : null;

    console.debug(`Next cursor: ${pageCursor}`);

    if (conversations.length > 0 && pageCursor !== null) {
      okToPage = await confirm('There are more conversations. Do you want to continue?');
    }
  } while (okToPage && pageCursor !== null);

  return {
    pages,
    conversations: pages.flatMap(({ conversations }) => conversations),
    failed,
  };
};

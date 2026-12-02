import { Client } from '@vonage/server-client';
import { confirm } from '../ux/confirm.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import { coerceUrl } from '../utils/coerceUrl.js';
import { coerceJSON } from '../utils/coerceJSON.js';
import { userSummary } from './display.js';

export const userFlags = {
  name: {
    type: 'string',
    describe: 'Your internal user name. Must be unique. If not supplied a randomly generated name will be used.',
    group: 'User',
  },
  'display-name': {
    type: 'string',
    describe: 'The public facing name of the user',
    group: 'User',
  },
  'image-url': {
    type: 'string',
    describe: 'A URL to an image to associate with the user',
    group: 'User',
    coerce: coerceUrl('image-url'),
  },
  'custom-data': {
    type: 'string',
    describe: 'Custom data (as JSON) to associate with the user',
    group: 'User',
    coerce: coerceJSON('custom-data'),
  },
  ttl: {
    type: 'number',
    describe: 'Time to leave. After how many seconds an empty user is deleted.',
    group: 'User',
  },
  'pstn-number': {
    type: 'string',
    array: true,
    describe: 'Phone number to associate with the user',
    group: 'pstn',
  },
  'sip-url': {
    type: 'string',
    array: true,
    describe: 'SIP URL to associate with the user',
    group: 'SIP',
  },
  'sip-username': {
    type: 'string',
    array: true,
    describe: 'SIP username to associate with the user',
    group: 'SIP',
    implies: ['sip-url', 'sip-password'],
  },
  'sip-password': {
    type: 'string',
    array: true,
    describe: 'SIP password to associate with the user',
    group: 'SIP',
    implies: ['sip-url', 'sip-username'],
  },
  'websocket-url': {
    type: 'string',
    array: true,
    describe: 'Websocket URL to associate with the user',
    group: 'Websocket',
  },
  'websocket-content-type': {
    type: 'string',
    array: true,
    describe: 'Websocket content type to associate with the user',
    group: 'Websocket',
    implies: ['websocket-url'],
  },
  'websocket-headers': {
    type: 'string',
    array: true,
    describe: 'Websocket headers (input as JSON) to associate with the user',
    group: 'Websocket',
    coerce: coerceJSON('websocket-headers'),
    implies: ['websocket-url'],
  },
  'sms-number': {
    type: 'string',
    array: true,
    describe: 'Phone number that this user can send/receive SMS from',
    group: 'SMS',
  },
  'mms-number': {
    type: 'string',
    array: true,
    describe: 'Phone number that this user can send/receive MMS from',
    group: 'MMS',
  },
  'whats-app-number': {
    type: 'string',
    array: true,
    describe: 'Phone number that this user can send/receive Whats App messages',
    group: 'WhatsApp',
  },
  'viber-number': {
    type: 'string',
    array: true,
    describe: 'Phone number that this user can send/receive Viber messages from',
    group: 'Viber',
  },
  'facebook-messenger-id': {
    type: 'string',
    array: true,
    describe: 'Facebook Messenger ID that this user can send/receive messages from',
    group: 'Facebook Messenger',
  },
};

export const validateSip = ({ sipUrl, sipUsername, sipPassword }) => !sipUrl
  || Boolean(sipUsername
    && sipPassword
    && (sipUsername.length === 0 || sipUsername.length === sipPassword.length));

export const normalizeSip = ({ sipUrl, sipUsername = [], sipPassword = [] }) => sipUrl
  ? sipUrl.map((url, index) => ({
    uri: url,
    ...(sipUsername[index] ? { username: sipUsername[index] } : {}),
    ...(sipPassword[index] ? { password: sipPassword[index] } : {}),
  }))
  : undefined;

export const validateWss = ({ websocketUrl, websocketHeaders, websocketContentType }) => !websocketUrl
  || !((websocketContentType?.length > 0 && websocketContentType.length !== websocketUrl.length)
    || (websocketHeaders?.length > 0 && websocketHeaders.length !== websocketUrl.length));

export const normalizeWss = ({ websocketUrl, websocketHeaders, websocketContentType }) => websocketUrl
  ? websocketUrl.map((url, index) => ({
    uri: url,
    ...((websocketContentType || [])[index] ? { contentType: websocketContentType[index] } : {}),
    ...((websocketHeaders || [])[index] ? { headers: websocketHeaders[index] } : {}),
  }))
  : undefined;

const buildUser = (argv) => JSON.parse(JSON.stringify({
  name: argv.name,
  displayName: argv.displayName,
  imageUrl: argv.imageUrl,
  properties: {
    customData: argv.customData,
    ttl: argv.ttl,
  },
  channels: {
    sip: normalizeSip(argv),
    websocket: normalizeWss(argv),
    pstn: argv.pstnNumber?.map((number) => ({ number })),
    sms: argv.smsNumber?.map((number) => ({ number })),
    mms: argv.mmsNumber?.map((number) => ({ number })),
    whatsapp: argv.whatsAppNumber?.map((number) => ({ number })),
    viber: argv.viberNumber?.map((number) => ({ number })),
    messenger: argv.facebookMessengerId?.map((id) => ({ id })),
  },
}));

const validationFailure = (message) => ({
  failure: {
    message,
    exitCode: 2,
  },
});

export const createUser = async (argv) => {
  if (!validateSip(argv)) {
    return validationFailure('Invalid SIP configuration');
  }

  if (!validateWss(argv)) {
    return validationFailure('Invalid Websocket configuration');
  }

  const user = buildUser(argv);
  const createdUser = await makeSDKCall(
    argv.SDK.users.createUser.bind(argv.SDK.users),
    'Creating User',
    user,
  );

  return { user: createdUser };
};

export const showUser = (argv) => makeSDKCall(
  argv.SDK.users.getUser.bind(argv.SDK.users),
  'Fetching User',
  argv.id,
);

export const deleteUser = async (argv) => {
  const user = await makeSDKCall(
    argv.SDK.users.getUser.bind(argv.SDK.users),
    'Fetching User',
    argv.id,
  );

  if (!await confirm('Are you sure you want to delete this user?')) {
    return { deleted: false, user };
  }

  await makeSDKCall(
    argv.SDK.users.deleteUser.bind(argv.SDK.users),
    'Deleting user',
    user.id,
  );

  return { deleted: true, user };
};

export const listUsers = async (argv) => {
  const pages = [];
  let pageCursor = argv.cursor;
  let okToPage = false;

  do {
    const response = Client.transformers.snakeCaseObjectKeys(
      await makeSDKCall(
        argv.SDK.users.getUserPage.bind(argv.SDK.users),
        !okToPage ? 'Fetching users' : 'Fetching more users',
        {
          pageSize: argv.pageSize,
          cursor: pageCursor,
          name: argv.name,
          sort: argv.sort,
        },
      ) || {},
      true,
      true,
    );
    const users = [...(response.embedded?.users || [])];
    pages.push({
      users,
      summaries: users.map(userSummary),
    });

    pageCursor = response.links?.next?.href
      ? new URL(response.links.next.href).searchParams.get('cursor')
      : null;

    if (pageCursor !== null) {
      okToPage = await confirm('There are more users. Do you want to continue?');
    }
  } while (okToPage && pageCursor !== null);

  return {
    pages,
    users: pages.flatMap(({ users }) => users),
  };
};

export const updateUser = async (argv) => {
  if (!validateSip(argv)) {
    return validationFailure('Invalid SIP configuration');
  }

  if (!validateWss(argv)) {
    return validationFailure('Invalid Websocket configuration');
  }

  const user = await makeSDKCall(
    argv.SDK.users.getUser.bind(argv.SDK.users),
    'Fetching User',
    argv.id,
  );
  const userToUpdate = JSON.parse(JSON.stringify({
    id: user.id,
    name: argv.name ? argv.name : user.name,
    displayName: argv.displayName ? argv.displayName : user.displayName,
    imageUrl: argv.imageUrl ? argv.imageUrl : user.imageUrl,
    properties: {
      customData: argv.customData ? argv.customData : user.properties.customData,
      ttl: argv.ttl ? argv.ttl : user.properties.ttl,
    },
    channels: {
      sip: normalizeSip(argv),
      websocket: normalizeWss(argv),
      pstn: argv.pstnNumber ? argv.pstnNumber.map((number) => ({ number })) : user.channels?.pstn,
      sms: argv.smsNumber ? argv.smsNumber.map((number) => ({ number })) : user.channels?.sms,
      mms: argv.mmsNumber ? argv.mmsNumber.map((number) => ({ number })) : user.channels?.mms,
      whatsapp: argv.whatsAppNumber ? argv.whatsAppNumber.map((number) => ({ number })) : user.channels?.whatsapp,
      viber: argv.viberNumber ? argv.viberNumber.map((number) => ({ number })) : user.channels?.viber,
      messenger: argv.facebookMessengerId ? argv.facebookMessengerId.map((id) => ({ id })) : user.channels?.messenger,
    },
  }));

  const updatedUser = await makeSDKCall(
    argv.SDK.users.updateUser.bind(argv.SDK.users),
    'Updating User',
    userToUpdate,
  );

  return { user: updatedUser };
};

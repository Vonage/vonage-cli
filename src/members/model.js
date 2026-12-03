import { confirm } from '../ux/confirm.js';
import { dumpCommand } from '../ux/dump.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';
import { memberSummary } from './display.js';

const addChannelToMember = (member, argv) => {
  if (argv.channelToUser) return addUserChannel(member, argv);
  if (argv.channelToPhone) return addPhoneChannel(member, argv);
  if (argv.channelToSms) return addSMSChannel(member, argv);
  if (argv.channelToMms) return addMMSChannel(member, argv);
  if (argv.channelToWhatsapp) return addWhatsAppChannel(member, argv);
  if (argv.channelToViber) return addViberChannel(member, argv);
  if (argv.channelToMessenger) return addMessengerChannel(member, argv);
  return member;
};

const addUserChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'app',
    to: { type: 'app', user: argv.channelToUser },
  },
});

const addPhoneChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'phone',
    to: { type: 'phone', number: argv.channelToPhone },
  },
});

const addSMSChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'sms',
    to: { type: 'sms', number: argv.channelToSms },
  },
});

const addMMSChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'mms',
    to: { number: argv.channelToMms },
  },
});

const addWhatsAppChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'whatsapp',
    to: { number: argv.channelToWhatsapp },
  },
});

const addViberChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'viber',
    to: { id: argv.channelToViber },
  },
});

const addMessengerChannel = (member, argv) => Object.assign(member, {
  channel: {
    ...member.channel,
    type: 'messenger',
    to: { id: argv.channelToMessenger },
  },
});

const buildMember = (argv) => JSON.parse(JSON.stringify(addChannelToMember({
  user: { id: argv.userId, name: argv.userName },
  state: argv.state,
  channel: {
    from: {
      type: argv.channelFromType?.join(','),
      number: argv.channelFromPhone,
    },
  },
  media: {
    audioSettings: {
      enabled: argv.audioEnabled,
      earmuffed: argv.audioEarmuffed,
      muted: argv.audioMuted,
    },
    audio: argv.audio,
  },
  knockingId: argv.knockingId,
  memberIdInviting: argv.memberIdInviting,
  from: argv.fromMemberId,
}, argv)));

export const createMember = async (argv) => {
  if (!argv.userId && !argv.userName) {
    return {
      failure: {
        message: `You must provide either the ${dumpCommand('--user-id')} or ${dumpCommand('--user-name')} flag`,
        exitCode: 1,
      },
    };
  }

  const { SDK, conversationId } = argv;
  await makeSDKCall(
    SDK.conversations.getConversation.bind(SDK.conversations),
    'Fetching conversation',
    conversationId,
  );

  const member = buildMember(argv);
  console.debug('Creating member', member);
  const createdMember = await makeSDKCall(
    SDK.conversations.createMember.bind(SDK.conversations),
    'Creating member',
    conversationId,
    member,
  );
  console.debug('Member created', createdMember);
  return { member: createdMember };
};

export const showMember = (argv) => makeSDKCall(
  argv.SDK.conversations.getMember.bind(argv.SDK.conversations),
  'Fetching member',
  argv.conversationId,
  argv.memberId,
);

export const listMembers = async (argv) => {
  const pages = [];
  let pageCursor = argv.cursor;
  let okToPage = false;

  do {
    console.debug(`Fetching members for conversation ${argv.conversationId} with cursor: ${pageCursor}`);
    const response = await makeSDKCall(
      argv.SDK.conversations.getMemberPage.bind(argv.SDK.conversations),
      !okToPage ? 'Fetching members' : 'Fetching more members',
      argv.conversationId,
      { pageSize: argv.pageSize, cursor: pageCursor },
    );
    console.debug('Members fetched', response);
    console.debug('Members', response);

    if (response.members.length === 0) {
      return {
        pages,
        members: pages.flatMap(({ members }) => members),
        empty: true,
      };
    }

    pages.push({ members: response.members, summaries: response.members.map(memberSummary) });
    pageCursor = response.links?.next?.href
      ? new URL(response.links.next.href).searchParams.get('cursor')
      : null;
    console.debug(`Next cursor: ${pageCursor}`);

    if (pageCursor !== null) {
      okToPage = await confirm('There are more members. Do you want to continue?');
    }
  } while (okToPage && pageCursor !== null);

  return {
    pages,
    members: pages.flatMap(({ members }) => members),
    empty: false,
  };
};

export const updateMember = async (argv) => {
  const { SDK, conversationId, memberId } = argv;
  await makeSDKCall(
    SDK.conversations.getMember.bind(SDK.conversations),
    'Fetching member',
    conversationId,
    memberId,
  );
  const updatedMember = await makeSDKCall(
    SDK.conversations.updateMember.bind(SDK.conversations),
    'Updating member',
    conversationId,
    memberId,
    JSON.parse(JSON.stringify({
      state: argv.state,
      from: argv.from,
      reason: { code: argv.reasonCode, text: argv.reasonText },
    })),
  );
  console.debug('Updated member', updatedMember);
  return { member: updatedMember };
};

import { dumpCommand } from '../../ux/dump.js';
import { conversationIdFlag } from '../../conversations/conversationFlags.js';
import { appId, privateKey } from '../../credentialFlags.js';
import { yaml, json } from '../../commonFlags.js';
import { withView } from '../../mvc/handler.js';
import { createMemberController } from '../../members/memberController.js';

export const command = 'create <conversation-id>';

export const desc = 'Create a member in a conversation';

/* node:coverage disable */
export const builder = (yargs) => yargs
  .positional(
    'conversation-id',
    conversationIdFlag,
  )
  .options({
    'state': {
      describe: 'Member state',
      type: 'string',
      choices: ['joined', 'invited'],
      group: 'Member',
    },
    'user-id': {
      describe: 'User ID of the member',
      type: 'string',
      conflicts: ['user-name'],
      group: 'Member',
    },
    'user-name': {
      describe: 'User name of the member',
      type: 'string',
      conflicts: ['user-id'],
      group: 'Member',
    },

    // Channel flags
    'channel-from-type': {
      array: true,
      describe: 'Which channel types this member accepts messages from (if not set, all are accepted)',
      type: 'string',
      choices: ['app', 'phone', 'sms', 'mms', 'whatsapp', 'viber', 'messenger'],
      group: 'Member Channel',
    },

    // App
    'channel-to-user': {
      describe: 'The user ID of the member that this member can send messages to.',
      type: 'string',
      conflicts: [
        'channel-to-phone',
        'channel-to-sms',
        'channel-to-mms',
        'channel-to-whatsapp',
        'channel-to-viber',
        'channel-to-messenger',
      ],
      group: 'Member Channel',
    },

    // Phone Channel
    'channel-to-phone': {
      describe: 'The phone number of the member that this member can call.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-sms',
        'channel-to-mms',
        'channel-to-whatsapp',
        'channel-to-viber',
        'channel-to-messenger',
      ],
      implies: ['channel-from-phone'],
      group: 'Member Channel',
    },

    'channel-from-phone': {
      describe: 'The phone number of the member that this member accepts calls from.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-sms',
        'channel-to-mms',
        'channel-to-whatsapp',
        'channel-to-viber',
        'channel-to-messenger',
      ],
      group: 'Member Channel',
    },

    // SMS Channel
    'channel-to-sms': {
      describe: 'The phone number of the member that this member can send sms messages to.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-phone',
        'channel-to-mms',
        'channel-to-whatsapp',
        'channel-to-viber',
        'channel-to-messenger',
      ],
      group: 'Member Channel',
    },

    // MMS Channel
    'channel-to-mms': {
      describe: 'The phone number of the member that this member can send mms messages to.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-phone',
        'channel-to-sms',
        'channel-to-whatsapp',
        'channel-to-viber',
        'channel-to-messenger',
      ],
      group: 'Member Channel',
    },

    // WhatsApp Channel
    'channel-to-whatsapp': {
      describe: 'The phone number of the member that this member can send WhatsApp messages to.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-phone',
        'channel-to-sms',
        'channel-to-mms',
        'channel-to-viber',
        'channel-to-messenger',
      ],
      group: 'Member Channel',
    },

    // Viber Channel
    'channel-to-viber': {
      describe: 'The id of the member that this member can send viber messages to.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-phone',
        'channel-to-sms',
        'channel-to-mms',
        'channel-to-whatsapp',
        'channel-to-messenger',
      ],
      group: 'Member Channel',
    },

    // Messenger Channel
    'channel-to-messenger': {
      describe: 'The id of the member that this member can send messenger messages to.',
      type: 'string',
      conflicts: [
        'channel-to-user',
        'channel-to-phone',
        'channel-to-sms',
        'channel-to-mms',
        'channel-to-whatsapp',
        'channel-to-viber',
      ],
      group: 'Member Channel',
    },

    // Audio
    'audio-enabled': {
      describe: 'Audio enabled',
      type: 'boolean',
      group: 'Member Audio',
    },
    'audio-earmuffed': {
      describe: 'Audio earmuffed',
      type: 'boolean',
      group: 'Member Audio',
    },
    'audio-muted': {
      describe: 'Audio muted',
      type: 'boolean',
      group: 'Member Audio',
    },
    'audio': {
      describe: 'Is an audio connection possible',
      type: 'boolean',
      group: 'Member Audio',
    },

    // Invitation
    'knocking-id': {
      describe: 'Knocker ID. A knocker is a pre-member of a conversation who does not exist yet',
      type: 'string',
      group: 'Member',
    },
    'member-id-inviting': {
      describe: 'Member ID of the member that sends the invitation',
      type: 'string',
      group: 'Member',
    },
    'from-member-id': {
      describe: 'Member ID of the member that sends the invitation',
      type: 'string',
      group: 'Member',
    },
    'app-id': appId,
    'private-key': privateKey,
    'yaml': yaml,
    'json': json,
  })
  .example(
    dumpCommand('vonage members create <conversation-id> [--user-id <id>]'),
    'Create a member in a conversation',
  )
  .demandOption(['state', 'channel-from-type']);
/* node:coverage enable */

export const handler = withView(createMemberController);

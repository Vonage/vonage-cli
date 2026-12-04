import YAML from 'yaml';
import chalk from 'chalk';
import { displayDate } from '../ux/locale.js';
import { descriptionList } from '../ux/descriptionList.js';
import { indentLines } from '../ux/indentLines.js';
import { dumpYesNo } from '../ux/dumpYesNo.js';
import { table } from '../ux/table.js';
import { Client } from '@vonage/server-client';
const userSummary = ({ name, id, displayName } = {}) => Object.fromEntries([
  ['User ID', id],
  ['Name', name],
  ['Display Name', displayName],
]);



import { stateLabels, channelLabels, memberChannelType } from './labels.js';

export const memberSummary = ({ id, state }) => Object.fromEntries([
  ['Member ID', id],
  ['State', stateLabels[state]],
]);

export const memberTimestamps = ({ invited, joined, left }) => Object.fromEntries([
  ['Invited', displayDate(invited)],
  ['Joined', displayDate(joined)],
  ['Left', displayDate(left)],
]);

export const memberChannel = (channel) => {
  const result = {
    'Channel Type': channelLabels[channel?.type],
    'Can accept messages from': memberChannelType(channel?.from),
  };

  switch (channel?.type) {
    case 'app':
      result['Can message user'] = channel?.to?.user;
      break;
    case 'phone':
      result['Can call'] = channel?.to?.number;
      break;
    case 'sms':
      result['Can send SMS messages to'] = channel?.to?.number;
      break;
    case 'mms':
      result['Can send MMS messages to'] = channel?.to?.number;
      break;
    case 'whatsapp':
      result['Can send WhatsApp messages to'] = channel?.to?.number;
      break;
    case 'viber':
      result['Can send Viber messages to'] = channel?.to?.id;
      break;
    case 'messenger':
      result['Can send Messenger messages to'] = channel?.to?.id;
      break;
  }

  return result;
};

export const formatChannel = (channel) => [
  chalk.underline('Channel'),
  indentLines(descriptionList(memberChannel(channel))),
];

export const formatTimestamps = (timestamps) => [
  chalk.underline('Timestamps'),
  indentLines(descriptionList(memberTimestamps(timestamps))),
];

export const formatFullMember = (member) => {
  const output = [
    descriptionList({
      ...memberSummary(member),
      'Knocking Id': member.knockingId,
      'Invited by': member.memberIdInviting,
    }),
  ];

  if (Object.hasOwn('joined', member.initiator)) {
    output.push(descriptionList({
      'Invited by user': member.initiator.userId,
      'As member': member.initiator.memberId,
    }));
  }

  if (Object.hasOwn('invited', member.initiator)) {
    output.push(descriptionList({
      'Invited by admin': dumpYesNo(member.initiator.admin),
    }));
  }

  output.push(
    '',
    chalk.underline('User'),
    indentLines(descriptionList(userSummary(member.user))),
    '',
    ...formatTimestamps(member.timestamp),
    '',
    ...formatChannel(member.channel),
  );

  return output;
};


const structuredMember = (member) => Client.transformers.snakeCaseObjectKeys(member, true);

export class MemberCreateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log('');
    formatFullMember(this.result.member).forEach((line) => console.log(line));
  }

  renderJSON() {
    console.log(JSON.stringify(structuredMember(this.result.member), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(structuredMember(this.result.member), null, 2));
  }
}

export class MemberShowView extends MemberCreateView {
  render() {
    formatFullMember(this.result.member).forEach((line) => console.log(line));
  }
}

export class MemberUpdateView extends MemberCreateView {
  render() {
    console.log('');
    console.log('');
    formatFullMember(this.result.member).forEach((line) => console.log(line));
  }
}

export class MemberListView {
  constructor(result) {
    this.result = result;
  }

  async render() {
    for (const page of this.result.pages) {
      const output = await table(page.members.map(memberSummary));
      if (output !== undefined) {
        console.log(output);
      }
    }
    if (this.result.empty) {
      console.log('No members found for this conversation.');
    }
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.members.map(structuredMember), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.members.map(structuredMember), null, 2));
  }
}

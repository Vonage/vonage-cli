import chalk from 'chalk';
import { redact } from '../ux/redact.js';
import { indentLines } from '../ux/indentLines.js';
import { descriptionList } from '../ux/descriptionList.js';

export const userSummary = ({ name, id, displayName } = {}) => Object.fromEntries([
  ['User ID', id],
  ['Name', name],
  ['Display Name', displayName],
]);

const fullUser = ({ imageUrl, properties, ...rest }) => ({
  ...userSummary(rest),
  ['Image URL']: imageUrl,
  ['Time to Live']: properties?.ttl,
});

const userSIPChannelLines = ({ sip }) => sip
  ? [
    chalk.underline('SIP'),
    indentLines(
      sip.map(({ uri, username, password }) =>
        descriptionList({
          URI: uri,
          Username: username,
          Password: redact(password),
        }) + '\n',
      ).join('\n'),
    ),
  ].join('\n')
  : null;

const userWebsocketChannelHeaderLines = (headers) => headers
  ? [
    '',
    chalk.bold.underline('Headers'),
    indentLines(
      Object.entries(headers).map(([key, value]) =>
        descriptionList({ [key]: value }) + '\n',
      ).join('\n'),
    ),
  ].join('\n')
  : [];

const userWebsocketChannelLines = ({ websocket }) => websocket
  ? [
    chalk.underline('Web Socket'),
    indentLines(
      websocket.map(({ uri, contentType, headers }) =>
        descriptionList({
          URL: uri,
          'Content Type': contentType,
        }) + userWebsocketChannelHeaderLines(headers),
      ).join('\n'),
    ),
  ].join('\n')
  : null;

const channelLines = (channels = {}) => [
  indentLines(channels.pstn
    ? [
      chalk.underline('PSTN'),
      indentLines(channels.pstn.map(({ number }) => descriptionList({ Number: number })).join('\n')),
      '',
    ].join('\n')
    : null),
  indentLines(userSIPChannelLines(channels)),
  indentLines(userWebsocketChannelLines(channels)),
  indentLines(channels.sms
    ? [
      chalk.underline('SMS'),
      indentLines(channels.sms.map(({ number }) => descriptionList({ Number: number })).join('\n')),
      '',
    ].join('\n')
    : null),
  indentLines(channels.mms
    ? [
      chalk.underline('MMS'),
      indentLines(channels.mms.map(({ number }) => descriptionList({ Number: number })).join('\n')),
      '',
    ].join('\n')
    : null),
  indentLines(channels.whatsapp
    ? [
      chalk.underline('WhatsApp'),
      indentLines(channels.whatsapp.map(({ number }) => descriptionList({ Number: number })).join('\n')),
      '',
    ].join('\n')
    : null),
  indentLines(channels.viber
    ? [
      chalk.underline('Viber'),
      indentLines(channels.viber.map(({ number }) => descriptionList({ Number: number })).join('\n')),
      '',
    ].join('\n')
    : null),
  indentLines(channels.messenger
    ? [
      chalk.underline('Messenger'),
      indentLines(channels.messenger.map(({ id }) => descriptionList({ Id: id })).join('\n')),
      '',
    ].join('\n')
    : null),
].filter((line) => line);

export const formatFullUser = (user) => descriptionList(fullUser(user));

export const formatUserChannels = ({ channels = {} }) => [
  'Channels:',
  ...(channelLines(channels).length > 0 ? channelLines(channels) : ['  None Set']),
].join('\n');

export const displayFullUser = (user) => {
  console.log(formatFullUser(user));
  console.log('');
  console.log(formatUserChannels(user));
};

export { fullUser };

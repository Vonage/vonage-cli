export const stateLabels = {
  INVITED: 'Invited',
  JOINED: 'Joined',
  LEFT: 'Left',
  UNKNOWN: 'Unknown',
};

export const channelLabels = {
  app: 'Application',
  phone: 'Phone',
  sms: 'SMS',
  mms: 'MMS',
  whatsapp: 'WhatsApp',
  viber: 'Viber',
  messenger: 'Messenger',
};

export const memberChannelType = (from) => from
  ? from.type.split(',').map((channel) => channelLabels[channel]).join(', ')
  : undefined;

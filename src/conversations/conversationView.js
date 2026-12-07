import YAML from 'yaml';
import { table } from '../ux/table.js';

import { dumpYesNo } from '../ux/dumpYesNo.js';
import { indentLines } from '../ux/indentLines.js';
import { descriptionList } from '../ux/descriptionList.js';
import { displayDate } from '../ux/locale.js';
import chalk from 'chalk';

const conversationSummary = ({ name, id, displayName, imageUrl } = {}) => Object.fromEntries([
  ['Name', name],
  ['Conversation ID', id],
  ['Display Name', displayName],
  ['Image URL', imageUrl],
]);

const formatConversation = (conversation) => [
  descriptionList([
    ...Object.entries(conversationSummary(conversation)),
    ['State', conversation.state],
    ['Time to Leave', conversation.properties?.ttl],
    ['Created at', displayDate(conversation.timestamp?.created)],
    ['Updated at', displayDate(conversation.timestamp?.updated)],
    ['Destroyed at', displayDate(conversation.timestamp?.destroyed)],
    ['Sequence', conversation.sequenceNumber],
  ]),
  '',
  chalk.underline('Media State:'),
  indentLines(descriptionList([
    ['Earmuffed', dumpYesNo(conversation.mediaState?.earmuff)],
    ['Muted', dumpYesNo(conversation.mediaState?.mute)],
    ['Playing Stream', dumpYesNo(conversation.mediaState?.playStream)],
    ['Recording', dumpYesNo(conversation.mediaState?.recording)],
    ['Transcribing', dumpYesNo(conversation.mediaState?.transcribing)],
    ['Text To Speech', dumpYesNo(conversation.mediaState?.tts)],
  ])),
];

const renderJSON = (value) => console.log(JSON.stringify(value, null, 2));
const renderYAML = (value) => console.log(YAML.stringify(value));

class ConversationView {
  renderJSON() {
    renderJSON(this.result);
  }

  renderYAML() {
    renderYAML(this.result);
  }
}

export class ConversationCreateView extends ConversationView {
  constructor(result) {
    super();
    this.result = result;
  }

  render() {
    if (this.result.aborted) {
      console.log('Aborting');
      return;
    }

    console.log('');
    formatConversation(this.result.conversation).forEach((line) => console.log(line));
  }

  renderJSON() {
    if (this.result.aborted) {
      console.log('Aborting');
      return;
    }

    renderJSON(this.result.conversation);
  }

  renderYAML() {
    if (this.result.aborted) {
      console.log('Aborting');
      return;
    }

    renderYAML(this.result.conversation);
  }
}

export class ConversationShowView extends ConversationCreateView {
  render() {
    if (!this.result.conversation) {
      console.error('No conversation found');
      return;
    }

    super.render();
  }

  renderJSON() {
    renderJSON(this.result.conversation);
  }

  renderYAML() {
    renderYAML(this.result.conversation);
  }
}

export class ConversationUpdateView extends ConversationCreateView {}

export class ConversationDeleteView extends ConversationView {
  constructor(result) {
    super();
    this.result = result;
  }

  render() {
    if (!this.result.deleted) {
      console.log('Conversation not deleted');
      return;
    }

    console.log('');
    console.log('Conversation deleted');
  }

  renderJSON() {
    renderJSON({
      deleted: this.result.deleted,
      conversation: this.result.conversation,
    });
  }

  renderYAML() {
    renderYAML({
      deleted: this.result.deleted,
      conversation: this.result.conversation,
    });
  }
}

export class ConversationListView extends ConversationView {
  constructor(result) {
    super();
    this.result = result;
  }

  async render() {
    if (this.result.failed) {
      return;
    }

    for (const page of this.result.pages) {
      if (page.conversations.length < 1) {
        console.log('No conversations found');
        continue;
      }

      console.log('');
      const output = await table(page.conversations.map(conversationSummary));
      if (output !== undefined) {
        console.log(output);
      }
    }

    console.log('Done Listing conversations');
  }

  renderJSON() {
    renderJSON(this.result.conversations);
  }

  renderYAML() {
    renderYAML(this.result.conversations);
  }
}

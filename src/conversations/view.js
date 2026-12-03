import YAML from 'yaml';
import { displayConversation } from './display.js';
import { table } from '../ux/table.js';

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
    displayConversation(this.result.conversation);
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
      const output = await table(page.summaries);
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

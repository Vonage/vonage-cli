import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { displayFullMember } from './display.js';
import { table } from '../ux/table.js';

const structuredMember = (member) => Client.transformers.snakeCaseObjectKeys(member, true);

export class MemberCreateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log('');
    displayFullMember(this.result.member);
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
    displayFullMember(this.result.member);
  }
}

export class MemberUpdateView extends MemberCreateView {
  render() {
    console.log('');
    console.log('');
    displayFullMember(this.result.member);
  }
}

export class MemberListView {
  constructor(result) {
    this.result = result;
  }

  async render() {
    for (const page of this.result.pages) {
      const output = await table(page.summaries);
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

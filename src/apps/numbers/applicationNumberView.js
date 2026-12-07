import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { formatNumbers, formatFullNumber } from '../../numbers/numberView.js';
import { descriptionList } from '../../ux/descriptionList.js';
import { dumpCommand } from '../../ux/dump.js';
import { getAppCapabilities } from '../capabilities.js';

const renderJSON = (value) => console.log(JSON.stringify(value, null, 2));
const renderYAML = (value) => console.log(YAML.stringify(value, null, 2));
const structuredNumber = (number) => Client.transformers.snakeCaseObjectKeys(number, true, false);

export class AppNumberLinkView {
  constructor(result) {
    this.result = result;
  }

  render() {
    if (this.result.aborted) {
      console.log('Aborted');
      return;
    }

    if (this.result.alreadyLinked) {
      console.log('Number is already linked to this application');
      console.log('');
      console.log(descriptionList(formatFullNumber(this.result.number)));
      return;
    }

    console.log('');
    console.log('Number linked');
    console.log(descriptionList(formatFullNumber(this.result.linkedNumber)));
  }

  renderJSON() {
    if (!this.result.linkedNumber) {
      this.render();
      return;
    }

    renderJSON(this.result.linkedNumber);
  }

  renderYAML() {
    if (!this.result.linkedNumber) {
      this.render();
      return;
    }

    renderYAML(this.result.linkedNumber);
  }
}

export class AppNumberListView {
  constructor(result) {
    this.result = result;
  }

  async render() {
    console.log('');

    if (this.result.totalNumbers === 0) {
      console.log('No numbers linked to this application.');
      console.log('');
      console.log(`Use ${dumpCommand('vonage apps numbers link')} to link a number to this application.`);
      return;
    }

    const applicationCapabilities = getAppCapabilities(this.result.application);
    const hasCorrectCapabilities = applicationCapabilities.includes('messages')
      || applicationCapabilities.includes('voice');

    if (this.result.numbers.length > 0 && !hasCorrectCapabilities && !this.result.failure) {
      console.warn('This application does not have the voice or messages capability enabled');
    }

    console.log(this.result.totalNumbers > 1
      ? `There are ${this.result.totalNumbers} numbers linked:`
      : 'There is 1 number linked:');
    console.log('');

    const output = await formatNumbers(this.result.numbers, ['type', 'feature', 'country']);
    if (output) {
      console.log(output);
    }

    if (this.result.failure) {
      console.error(this.result.failure.message);
    }
  }

  renderJSON() {
    renderJSON(this.result.numbers.map(structuredNumber));
  }

  renderYAML() {
    renderYAML(this.result.numbers.map(structuredNumber));
  }
}

export class AppNumberUnlinkView {
  constructor(result) {
    this.result = result;
  }

  render() {
    switch (this.result.status) {
      case 'notFound':
        console.error('Number not found');
        return;
      case 'notLinked':
        console.log('Number is not linked to an application');
        return;
      case 'wrongApplication':
        console.error('Number is not linked to this application');
        return;
      case 'aborted':
        console.log('Aborted');
        return;
      default:
        console.log('');
        console.log('Number unlinked');
        console.log(descriptionList(formatFullNumber(this.result.number)));
    }
  }

  renderJSON() {
    if (this.result.status !== 'unlinked') {
      this.render();
      return;
    }

    console.log('');
    renderJSON(this.result.number);
  }

  renderYAML() {
    if (this.result.status !== 'unlinked') {
      this.render();
      return;
    }

    console.log('');
    renderYAML(this.result.number);
  }
}

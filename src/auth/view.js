import YAML from 'yaml';
import { formatAuth } from '../ux/dumpAuth.js';
import { dumpBoolean } from '../ux/dumpYesNo.js';

const dumpOptions = {
  noEmoji: true,
  includeText: true,
  trueWord: '',
  falseWord: 'No! ',
};

export class AuthCheckView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log(this.result.configFile);
    console.log('');
    console.log(formatAuth(this.result.config, this.result.showAll));
    console.log('');

    if (!this.result.checkApplication) {
      console.log('Checking App ID and Private Key: ... skipped');
    }
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

export class AuthSetView {
  constructor(result) {
    this.result = result;
  }

  render() {
    if (this.result.saved) {
      console.log('');
      console.log(formatAuth(this.result.auth));
    }
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

export class AuthShowView {
  constructor(result, showAll) {
    this.result = result;
    this.showAll = showAll;
  }

  render() {
    this.result.entries.forEach((entry) => {
      const label = entry.scope === 'local' ? 'Local' : 'Global';
      console.log(`${dumpBoolean({ value: entry.exists, ...dumpOptions })}${label} credentials found at: ${entry.configFile}`);
      console.log('');
      console.log(formatAuth(entry.config, this.showAll));
      console.log('');
    });
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.credentials, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.credentials));
  }
}

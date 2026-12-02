import YAML from 'yaml';
import { descriptionList } from '../ux/descriptionList.js';
import { dumpOnOff } from '../ux/dumpYesNo.js';

export class SettingsShowView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log(`Global settings file: ${this.result.settingsFile}`);
    console.log('');
    console.log(descriptionList({
      'Color Output': dumpOnOff(!this.result.settings.color),
      'Emoji Output': dumpOnOff(!this.result.settings.emoji),
      'Redaction': dumpOnOff(!this.result.settings.redact),
    }));
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

export class SettingsSetView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log(`Saved ${this.result.key}=${this.result.value}`);
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

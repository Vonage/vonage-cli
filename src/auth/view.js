import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { dumpValue } from '../ux/dump.js';
import { descriptionList } from '../ux/descriptionList.js';
import { redact } from '../ux/redact.js';

/**
  * Formats auth information for display.
  *
  * @param { Object } config - The auth config
  * @param { boolean } noRedact - Set to true to show the API secret
  */
export const formatAuth = (config, noRedact = false) => {
  const dumpConfig = Client.transformers.camelCaseObjectKeys(config);
  let privateKey = dumpConfig.privateKey ? 'Is Set' : null;

  switch (true) {
    case noRedact === true:
      privateKey = dumpConfig.privateKey;
      break;

    case privateKey === null:
      privateKey = null;
      break;

    default:
      privateKey = dumpConfig.privateKey.startsWith('-----BEGIN PRIVATE KEY-----')
        ? 'Is Set'
        : 'INVALID KEY';
      break;
  }

  const output = {};

  if (dumpConfig.apiKey) {
    output['API Key'] = dumpValue(dumpConfig.apiKey);
  }

  if (dumpConfig.apiSecret) {
    output['API Secret'] = dumpValue(noRedact
      ? dumpConfig.apiSecret
      : redact(dumpConfig.apiSecret),
    );
  }

  if (dumpConfig.appId) {
    output['App ID'] = dumpValue(dumpConfig.appId);
  }

  if (dumpConfig.privateKey) {
    output['Private Key'] = dumpValue(privateKey);
  }

  return descriptionList(output);
};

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

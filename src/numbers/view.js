import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { descriptionList } from '../ux/descriptionList.js';
import { getCountryName } from '../ux/locale.js';
import { dumpValue, dumpCommand } from '../ux/dump.js';
import { buildCountryString, displayCurrency } from '../ux/locale.js';
import { table } from '../ux/table.js';
import { typeLabels } from './types.js';
const displayNumber = (number = {}, fields = []) => Object.assign({
  'Number': number.msisdn,
  ...(fields.includes('country') ? { 'Country': buildCountryString(number.country) } : {}),
  ...(fields.includes('type') ? { 'Type': typeLabels[number.type] } : {}),
  ...(fields.includes('feature') ? { 'Features': number.features.sort().join(', ') } : {}),
  ...(fields.includes('monthly_cost') ? { 'Monthly Cost': displayCurrency(number.cost) } : {}),
  ...(fields.includes('setup_cost') ? { 'Setup Cost': displayCurrency(number.initialPrice) } : {}),
  ...(fields.includes('app_id') ? { 'Linked Application ID': number.appId || dumpValue('Not linked to any application') } : {}),
  ...(fields.includes('voice_callback_type') ? { 'Voice Callback': number.voiceCallbackType } : {}),
  ...(fields.includes('voice_callback_value') ? { 'Voice Callback Value': number.voiceCallbackValue } : {}),
  ...(fields.includes('voice_status_callback') ? { 'Voice Status Callback': number.voiceStatusCallback } : {}),
});

export const formatNumbers = async (numbers = [], fields = []) => {
  if (numbers.length > 0) {
    return table(numbers.map((number) => displayNumber(number, fields)));
  }
};

export const formatFullNumber = (number) => displayNumber(
  number,
  [
    'country',
    'type',
    'feature',
    'monthly_cost',
    'setup_cost',
    'app_id',
    'voice_callback_type',
    'voice_callback_value',
    'voice_status_callback',
  ],
);

const structuredNumber = (number) => Client.transformers.snakeCaseObjectKeys(number, true, false);

export class NumbersListView {
  constructor(result) {
    this.result = result;
  }

  async render() {
    console.log('');
    const qualifiers = [
      ...(this.result.country && [` in ${getCountryName(this.result.country)}`]) || [],
      ...((this.result.pattern && this.result.searchPattern === 'contains') && [` containing ${this.result.pattern}`]) || [],
      ...((this.result.pattern && this.result.searchPattern === 'ends') && [` ending with ${this.result.pattern}`]) || [],
      ...((this.result.pattern && this.result.searchPattern === 'starts') && [` starting with ${this.result.pattern}`]) || [],
    ];

    if (this.result.totalNumbers === 0) {
      console.log(['You do not have any numbers', ...qualifiers].join(''));
      console.log('');
      console.log(`Use ${dumpCommand('vonage numbers search')} and ${dumpCommand('vonage numbers buy')} to find a number to purchase.`);
      return;
    }

    console.log([
      this.result.totalNumbers > 1
        ? `There are ${this.result.totalNumbers} numbers`
        : 'There is 1 number',
      ...qualifiers,
    ].join(''));
    console.log('');
    const output = await formatNumbers(this.result.numbers, ['country', 'type', 'feature', 'app_id']);
    if (output) {
      console.log(output);
    }
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.numbers.map(structuredNumber), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.numbers.map(structuredNumber), null, 2));
  }
}

export class NumbersSearchView {
  constructor(result) {
    this.result = result;
  }

  async render() {
    console.log('');
    const typeQualifier = this.result.type ? `${typeLabels[this.result.type]} ` : '';
    const qualifiers = [
      ` available for purchase in ${getCountryName(this.result.country)}`,
      ...((this.result.pattern && this.result.searchPattern === 'contains') && [` containing ${this.result.pattern}`]) || [],
      ...((this.result.pattern && this.result.searchPattern === 'ends') && [` ending with ${this.result.pattern}`]) || [],
      ...((this.result.pattern && this.result.searchPattern === 'starts') && [` starting with ${this.result.pattern}`]) || [],
      ...((this.result.features && this.result.features.length > 0) && [` having the ${this.result.features.join(', ')} ${this.result.features.length > 1 ? 'features' : 'feature'}`]) || [],
    ];

    if (this.result.count === 0) {
      console.log([`There are no matching ${typeQualifier}numbers`, ...qualifiers].join(''));
      console.log('Try to broaden your search criteria');
      console.log('');
      return;
    }

    console.log([
      this.result.count > 1
        ? `There are ${this.result.count} ${typeQualifier}numbers`
        : `There is 1 ${typeQualifier}number`,
      ...qualifiers,
    ].join(''));
    console.log('');
    const fields = [
      ...(this.result.type === undefined ? ['type'] : []),
      'feature',
      'monthly_cost',
      'setup_cost',
    ];
    const output = await formatNumbers(this.result.numbers, fields);
    if (output) {
      console.log(output);
    }
    console.log(`Use ${dumpCommand('vonage numbers buy')} to purchase.`);
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.numbers.map(structuredNumber), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.numbers.map(structuredNumber), null, 2));
  }
}

export class NumberBuyView {
  constructor(result) {
    this.result = result;
  }

  render() {
    if (this.result.aborted) {
      console.log('Aborting purchase');
      return;
    }

    console.log('');
    console.log(`Number ${this.result.number.msisdn} purchased`);
    console.log('');
    console.log(descriptionList(formatFullNumber(this.result.number)));
  }

  renderJSON() {
    console.log('');
    console.log(JSON.stringify(structuredNumber(this.result.number), null, 2));
  }

  renderYAML() {
    console.log('');
    console.log(YAML.stringify(structuredNumber(this.result.number), null, 2));
  }
}

export class NumberCancelView {
  constructor(result) {
    this.result = result;
  }

  render() {
    if (!this.result.cancelled) {
      console.log('Number not cancelled');
      return;
    }

    console.log('');
    console.log('Number cancelled');
  }

  renderJSON() {
    console.log(JSON.stringify(structuredNumber(this.result.number), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(structuredNumber(this.result.number), null, 2));
  }
}

export class NumberUpdateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log('');
    console.log('');
    console.log('Number updated successfully');
    console.log('');
    console.log(descriptionList(formatFullNumber(this.result.number)));
  }

  renderJSON() {
    console.log(JSON.stringify(structuredNumber(this.result.number), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(structuredNumber(this.result.number), null, 2));
  }
}

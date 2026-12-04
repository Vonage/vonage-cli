import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { dumpYesNo } from '../ux/dumpYesNo.js';
import { displayCurrency } from '../ux/locale.js';
import { descriptionList } from '../ux/descriptionList.js';

export class BalanceView {
  constructor(balance) {
    this.balance = balance;
    this.data = Client.transformers.snakeCaseObjectKeys(balance, true, false);
  }

  render() {
    console.log('');
    console.log(descriptionList({
      'Account balance': displayCurrency(this.balance.value, this.balance.currency),
      'Auto-refill enabled': dumpYesNo(this.balance.autoReload),
    }));
  }

  renderJSON() {
    console.log(JSON.stringify(this.data, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.data));
  }
}

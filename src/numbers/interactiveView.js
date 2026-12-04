import YAML from 'yaml';
import chalk from 'chalk';
import { clearScreen } from '../ux/clear.js';
import { inputFromTTY } from '../ux/input.js';
import { readInteractiveKey, moveSelection } from '../ux/interactiveNavigation.js';
import { descriptionList } from '../ux/descriptionList.js';
import { formatFullNumber } from './numberView.js';
import {
  buyNumberInteractive,
  cancelNumberInteractive,
  updateNumberInteractive,
} from './interactiveModel.js';

const readKey = readInteractiveKey;

const readText = (message, value) => inputFromTTY({
  message,
  value,
  onKeyPress: (key) => key.name === 'escape' ? { cancelled: true } : undefined,
});

const renderList = (numbers, selected, expanded, title) => {
  clearScreen();
  process.stderr.write(`${chalk.bold(title)}\n`);
  process.stderr.write('Use ↑/↓ to move, Enter for details, e to edit, c to cancel, Esc to exit\n\n');
  numbers.forEach((number, index) => {
    const marker = index === selected ? '❯' : ' ';
    process.stderr.write(`${marker} ${number.msisdn} (${number.country})${expanded === index ? `\n  ${descriptionList(formatFullNumber(number))}` : ''}\n`);
  });
};

const editNumber = async (SDK, number) => {
  const voiceCallbackType = await readText('Voice callback type:', number.voiceCallbackType);
  if (voiceCallbackType?.cancelled) return number;
  const voiceCallbackValue = await readText('Voice callback value:', number.voiceCallbackValue);
  if (voiceCallbackValue?.cancelled) return number;
  const voiceStatusCallback = await readText('Voice status callback:', number.voiceStatusCallback);
  if (voiceStatusCallback?.cancelled) return number;

  return updateNumberInteractive(SDK, number, {
    voiceCallbackType,
    voiceCallbackValue,
    voiceStatusCallback,
  });
};

export class InteractiveNumbersView {
  constructor(result, argv, mode = 'owned') {
    this.result = result;
    this.argv = argv;
    this.mode = mode;
  }

  async render() {
    const numbers = this.result.numbers || [];
    if (numbers.length === 0) {
      process.stderr.write('No numbers found\n');
      return;
    }

    let selected = 0;
    let expanded;
    while (numbers.length > 0) {
      renderList(numbers, selected, expanded, this.mode === 'search' ? 'Available numbers' : 'Owned numbers');
      const { key, str } = await readKey();

      if (key.name === 'escape') return;
      if (key.name === 'up') selected = moveSelection(selected, numbers.length, 'up');
      if (key.name === 'down') selected = moveSelection(selected, numbers.length, 'down');
      if (str === '+') expanded = selected;
      if (str === '-') expanded = expanded === selected ? undefined : expanded;
      if (key.name === 'return') expanded = expanded === selected ? undefined : selected;

      if (str === 'e' && this.mode === 'owned') {
        numbers[selected] = await editNumber(this.argv.SDK, numbers[selected]);
      }

      if (str === 'c' && this.mode === 'owned') {
        const result = await cancelNumberInteractive(this.argv.SDK, numbers[selected]);
        if (result.cancelled) {
          numbers.splice(selected, 1);
          selected = Math.min(selected, numbers.length - 1);
        }
      }

      if (str === 'b' && this.mode === 'search') {
        await buyNumberInteractive(this.argv.SDK, numbers[selected]);
      }
    }
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.numbers, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.numbers));
  }
}

import chalk from 'chalk';
import { clearScreen } from '../../ux/clear.js';
import { inputFromTTY } from '../../ux/input.js';
import { descriptionList } from '../../ux/descriptionList.js';
import { formatFullNumber } from '../../numbers/numberView.js';
import { ExitException } from '../../mvc/exitException.js';
import {
  linkSelectedNumber,
  loadLinkedNumbers,
  loadOwnedNumbers,
  unlinkSelectedNumber,
} from './interactiveModel.js';
import {
  AppNumberLinkView,
  AppNumberListView,
  AppNumberUnlinkView,
} from './applicationNumberView.js';

const readKey = () => inputFromTTY({
  echo: false,
  onKeyPress: (key, str) => ({ key, str }),
});

const renderNumbers = (numbers, selected, expanded, title, instructions) => {
  clearScreen();
  process.stderr.write(`${chalk.bold(title)}\n`);
  process.stderr.write(`${instructions}\n\n`);

  numbers.forEach((number, index) => {
    const marker = index === selected ? '❯' : ' ';
    process.stderr.write(`${marker} ${number.msisdn} (${number.country})\n`);
    if (expanded === index) {
      process.stderr.write(`${descriptionList(formatFullNumber(number))}\n`);
    }
  });
};

const selectNumber = async (numbers, title, instructions) => {
  if (numbers.length === 0) {
    process.stderr.write('No numbers found\n');
    return;
  }

  let selected = 0;
  let expanded;

  while (true) {
    renderNumbers(numbers, selected, expanded, title, instructions);
    const { key, str } = await readKey();

    if (key.name === 'escape') {
      return;
    }

    if (key.name === 'up') {
      selected = selected > 0 ? selected - 1 : numbers.length - 1;
      continue;
    }

    if (key.name === 'down') {
      selected = selected < numbers.length - 1 ? selected + 1 : 0;
      continue;
    }

    if (str === '+') {
      expanded = selected;
      continue;
    }

    if (str === '-') {
      expanded = expanded === selected ? undefined : expanded;
      continue;
    }

    if (key.name === 'return') {
      return numbers[selected];
    }
  }
};

const throwFailure = (result) => {
  if (result.failure) {
    throw new ExitException(result.failure.message || '', result.failure.exitCode, false);
  }
};

export class AppNumberListInteractiveView {
  constructor(result, argv) {
    this.result = result;
    this.argv = argv;
  }

  async render() {
    if (this.result.totalNumbers === 0) {
      process.stderr.write('No numbers linked to this application\n');
      return;
    }

    if (this.result.missingCapabilities && !this.result.failure) {
      console.warn('This application does not have the voice or messages capability enabled');
    }

    await selectNumber(
      this.result.numbers,
      `Numbers linked to ${this.result.application?.name || this.argv.id}`,
      'Use ↑/↓ to move, +/- to expand, Esc to exit',
    );

    if (this.result.failure) {
      console.error(this.result.failure.message);
    }
  }

  renderJSON() {
    return new AppNumberListView(this.result).renderJSON();
  }

  renderYAML() {
    return new AppNumberListView(this.result).renderYAML();
  }
}

export class AppNumberLinkInteractiveView {
  constructor(argv) {
    this.argv = argv;
  }

  async render() {
    const result = await loadOwnedNumbers(this.argv);
    if ((result.numbers || []).length === 0) {
      throw new ExitException('Number not found', 20, false);
    }

    const number = await selectNumber(
      result.numbers || [],
      'Select a number to link',
      'Use ↑/↓ to move, Enter to link, +/- to expand, Esc to exit',
    );

    if (!number) {
      return;
    }

    const linkResult = await linkSelectedNumber(this.argv, number);
    throwFailure(linkResult);
    return new AppNumberLinkView(linkResult).render();
  }

  renderJSON() {
    return this.render();
  }

  renderYAML() {
    return this.render();
  }
}

export class AppNumberUnlinkInteractiveView {
  constructor(argv) {
    this.argv = argv;
  }

  async render() {
    const result = await loadLinkedNumbers(this.argv);
    const number = await selectNumber(
      result.numbers || [],
      `Select a number to unlink from ${result.application?.name || this.argv.id}`,
      'Use ↑/↓ to move, Enter to unlink, +/- to expand, Esc to exit',
    );

    if (!number) {
      return;
    }

    const unlinkResult = await unlinkSelectedNumber(this.argv, number);
    return new AppNumberUnlinkView(unlinkResult).render();
  }

  renderJSON() {
    return this.render();
  }

  renderYAML() {
    return this.render();
  }
}

export { selectNumber };

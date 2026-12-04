import chalk from 'chalk';
import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { inputFromTTY } from '../ux/input.js';
import { select } from '../ux/select.js';
import { clearScreen } from '../ux/clear.js';
import { updateApplicationInteractive, deleteApplicationInteractive } from './interactiveModel.js';
import { coerceKey } from '../utils/coerceKey.js';
import {
  capabilities,
  capabilityLabels,
  getAppCapabilities,
} from './capabilities.js';
import { dumpEnabledDisabled, dumpValidInvalid } from '../ux/dumpYesNo.js';
import { promptMessageCapabilities } from './prompts/capabilities/message.js';
import { promptNetworkCapabilities } from './prompts/capabilities/network.js';
import { promptRTCCapabilities } from './prompts/capabilities/rtc.js';
import { promptVerifyCapabilities } from './prompts/capabilities/verify.js';
import { promptVideoCapabilities } from './prompts/capabilities/video.js';
import { promptVoiceCapabilities } from './prompts/capabilities/voice.js';

const editableCapabilities = capabilities.filter((capability) => capability !== 'vbc');

const readKey = () => inputFromTTY({
  echo: false,
  onKeyPress: (key, str) => ({ key, str }),
});

const readText = (message, value) => inputFromTTY({
  message,
  value,
  onKeyPress: (key) => key.name === 'escape' ? { cancelled: true } : undefined,
});

const capabilityKey = (capability) => capability === 'network_apis'
  ? 'networkApis'
  : capability;

const capabilitySummary = (app) => {
  const appCapabilities = getAppCapabilities(app);
  return appCapabilities.length > 0
    ? appCapabilities.map((capability) => capabilityLabels[capability]).join(', ')
    : 'None';
};

const applicationLines = (app, selected, expanded) => {
  const marker = selected ? '❯' : ' ';
  const lines = [
    `${marker} ${app.name} (${app.id})`,
    `  Capabilities: ${capabilitySummary(app)}`,
  ];

  if (expanded) {
    lines.push(
      `  Improve AI: ${app.privacy?.improveAi ? 'On' : 'Off'}`,
      `  Public Key: ${app.keys?.publicKey ? 'Set' : 'Not Set'}`,
      '  Details:',
      `    Application ID: ${app.id}`,
    );
  }

  return lines;
};

const renderApplicationList = (apps, selectedIndex, expanded) => {
  clearScreen();
  process.stderr.write(`${chalk.bold('Applications')}\n`);
  process.stderr.write('Use ↑/↓ to move, Enter to select, +/- to expand, Esc to exit\n\n');

  apps.forEach((app, index) => {
    process.stderr.write(`${applicationLines(
      app,
      index === selectedIndex,
      expanded === index,
    ).join('\n')}\n`);
  });

  process.stderr.write('\nPress e to edit or d to delete the selected application\n');
};

const renderActionMenu = (app) => {
  clearScreen();
  process.stderr.write(`${chalk.bold(app.name)} (${app.id})\n\n`);
  process.stderr.write('Press e to edit, d to delete, or Esc to return to the list\n');
};

const renderEditor = (app, selectedIndex) => {
  const fields = [
    ['Name', app.name],
    ['Improve AI', app.privacy?.improveAi ? 'On' : 'Off'],
    ['Public key', app.keys?.publicKey ? 'Set' : 'Not Set'],
    ['Capabilities', capabilitySummary(app)],
    ['Save and return', ''],
    ['Cancel', ''],
  ];

  clearScreen();
  process.stderr.write(`${chalk.bold(`Edit ${app.name}`)}\n`);
  process.stderr.write('Use ↑/↓ or Tab to move, Enter to edit, Esc to cancel\n\n');
  fields.forEach(([label, value], index) => {
    process.stderr.write(`${index === selectedIndex ? '❯' : ' '} ${label}${value ? `: ${value}` : ''}\n`);
  });
};

const configureCapability = async (capability) => {
  switch (capability) {
    case 'messages':
      return promptMessageCapabilities();
    case 'networkApis':
      return promptNetworkCapabilities();
    case 'rtc':
      return promptRTCCapabilities();
    case 'verify': {
      const result = await promptVerifyCapabilities();
      return result?.verify || result;
    }
    case 'video':
      return promptVideoCapabilities();
    case 'voice':
      return promptVoiceCapabilities();
  }
};

const editCapabilities = async (app) => {
  const currentCapabilities = getAppCapabilities(app);
  const items = editableCapabilities.map((value) => ({
    value,
    option: capabilityLabels[value],
    selected: currentCapabilities.includes(value),
  }));

  const selected = await select({
    message: 'Select capabilities to configure',
    items: items,
    multiple: true,
  });

  app.capabilities = { ...(app.capabilities || {}) };
  const selectedCapabilities = selected.map(({ value }) => value);

  editableCapabilities.forEach((capability) => {
    if (!selectedCapabilities.includes(capability)) {
      app.capabilities[capabilityKey(capability)] = undefined;
    }
  });

  for (const capability of selectedCapabilities) {
    app.capabilities[capability] = await configureCapability(capability);
  }
};

const editPublicKey = async (app) => {
  while (true) {
    const keyFile = await readText('Path to the public key file (leave blank to keep it):');
    if (keyFile?.cancelled || !keyFile) {
      return Boolean(keyFile?.cancelled);
    }

    try {
      app.keys = {
        ...(app.keys || {}),
        publicKey: coerceKey('public')(keyFile),
      };
      return;
    } catch (error) {
      console.error(error.message);
    }
  }
};

const editApplication = async (SDK, application) => {
  const original = JSON.parse(JSON.stringify(application));
  const app = JSON.parse(JSON.stringify(application));
  const fields = 6;
  let selectedIndex = 0;

  while (true) {
    renderEditor(app, selectedIndex);
    const { key, str } = await readKey();

    if (key.name === 'escape') {
      return application;
    }

    if (key.name === 'up' || (key.name === 'tab' && key.shift) || key.name === 'left') {
      selectedIndex = selectedIndex > 0 ? selectedIndex - 1 : fields - 1;
      continue;
    }

    if (key.name === 'down' || key.name === 'tab' || key.name === 'right') {
      selectedIndex = selectedIndex < fields - 1 ? selectedIndex + 1 : 0;
      continue;
    }

    if (key.name !== 'return' && str !== ' ') {
      continue;
    }

    switch (selectedIndex) {
      case 0: {
        const name = await readText('Application name:', app.name);
        if (name?.cancelled) {
          return application;
        }
        app.name = name;
        break;
      }
      case 1:
        app.privacy = { ...(app.privacy || {}) };
        app.privacy.improveAi = !app.privacy.improveAi;
        break;
      case 2:
        if (await editPublicKey(app)) {
          return application;
        }
        break;
      case 3:
        await editCapabilities(app);
        break;
      case 4:
        return updateApplicationInteractive(SDK, original, app);
      case 5:
        return application;
    }
  }
};

const actionMenu = async (SDK, app) => {
  while (true) {
    renderActionMenu(app);
    const { key, str } = await readKey();

    if (key.name === 'escape') {
      return { action: 'back' };
    }

    if (str === 'e') {
      return { action: 'edit', app: await editApplication(SDK, app) };
    }

    if (str === 'd') {
      return { action: 'delete', deleted: await deleteApplicationInteractive(SDK, app) };
    }
  }
};

const interactiveListApplications = async (apps, { SDK } = {}) => {
  let selectedIndex = 0;
  let expanded;

  while (apps.length > 0) {
    renderApplicationList(apps, selectedIndex, expanded);
    const { key, str } = await readKey();

    if (key.name === 'escape') {
      return;
    }

    if (key.name === 'up') {
      selectedIndex = selectedIndex > 0 ? selectedIndex - 1 : apps.length - 1;
      continue;
    }

    if (key.name === 'down') {
      selectedIndex = selectedIndex < apps.length - 1 ? selectedIndex + 1 : 0;
      continue;
    }

    if (str === '+') {
      expanded = selectedIndex;
      continue;
    }

    if (str === '-') {
      expanded = expanded === selectedIndex ? undefined : expanded;
      continue;
    }

    if (str === 'e' || str === 'd') {
      const result = str === 'e'
        ? { action: 'edit', app: await editApplication(SDK, apps[selectedIndex]) }
        : { action: 'delete', deleted: await deleteApplicationInteractive(SDK, apps[selectedIndex]) };

      if (result.action === 'edit') {
        apps[selectedIndex] = result.app;
      }

      if (result.action === 'delete' && result.deleted) {
        apps.splice(selectedIndex, 1);
        selectedIndex = Math.min(selectedIndex, apps.length - 1);
      }
      continue;
    }

    if (key.name === 'return') {
      const result = await actionMenu(SDK, apps[selectedIndex]);
      if (result.action === 'edit') {
        apps[selectedIndex] = result.app;
      }
      if (result.action === 'delete' && result.deleted) {
        apps.splice(selectedIndex, 1);
        selectedIndex = Math.min(selectedIndex, apps.length - 1);
      }
    }
  }

  clearScreen();
  process.stderr.write('No applications found\n');
};

export {
  interactiveListApplications,
  editApplication,
  editCapabilities,
};

const interactiveApplicationLines = (application) => [
  `Name: ${application.name}`,
  `Application ID: ${application.id}`,
  `Improve AI: ${application.privacy?.improveAI ?? application.privacy?.improveAi ? 'On' : 'Off'}`,
  `Private/Public Key: ${application.keys?.publicKey ? 'Set' : 'Not Set'}`,
  `Capabilities: ${capabilitySummary(application)}`,
];

const renderInteractiveApplication = (application) => {
  clearScreen();
  process.stderr.write(`${chalk.bold('Application')}\n\n`);
  process.stderr.write(`${interactiveApplicationLines(application).join('\n')}\n`);
};

const waitForInteractiveExit = async () => inputFromTTY({
  echo: false,
  onKeyPress: (key) => key.name === 'escape' || key.name === 'return'
    ? { done: true }
    : undefined,
});

const renderValidation = (result) => {
  result.linkedNumberResults.forEach(({ number, valid }) => {
    process.stderr.write(`Checking if application has number ${number}: ${valid ? 'Linked' : 'Not linked'}\n`);
  });

  if (result.privateKeyProvided) {
    process.stderr.write(`Checking private and public key: ${dumpValidInvalid(result.correctPublicKey, true)}\n`);
  }

  result.capabilityResults.forEach(({ capability, valid }) => {
    const label = capabilityLabels[capability] || capability;
    process.stderr.write(`Application has ${label} capability: ${dumpEnabledDisabled(valid, true)}\n`);
  });

  if (result.failure) {
    process.stderr.write(`${result.failure.message}\n`);
  } else {
    process.stderr.write('Application validation passed ✅\n');
  }
};

const renderStructuredApplication = (application) =>
  Client.transformers.snakeCaseObjectKeys(application, true);

export class InteractiveApplicationCreateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    renderInteractiveApplication(this.result.application);
    if (this.result.dumpPrivateKey) {
      process.stderr.write(`\nPrivate key:\n${this.result.application.keys.privateKey}\n`);
    }
  }

  renderJSON() {
    console.log(JSON.stringify(renderStructuredApplication(this.result.application), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(renderStructuredApplication(this.result.application)));
  }
}

export class InteractiveApplicationInitView extends InteractiveApplicationCreateView {}

export class InteractiveApplicationShowView {
  constructor(result) {
    this.application = result.application;
  }

  async render() {
    renderInteractiveApplication(this.application);
    process.stderr.write('\nPress Esc or Enter to exit\n');
    await waitForInteractiveExit();
  }

  renderJSON() {
    console.log(JSON.stringify(renderStructuredApplication(this.application), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(renderStructuredApplication(this.application)));
  }
}

export class InteractiveApplicationUpdateView {
  constructor(result, argv) {
    this.application = result.application;
    this.argv = argv;
  }

  async render() {
    const original = JSON.stringify(this.application);
    const updated = await editApplication(this.argv.SDK, this.application);
    if (JSON.stringify(updated) !== original) {
      this.application = updated;
      process.stderr.write('Application updated\n');
    }
  }

  renderJSON() {
    console.log(JSON.stringify(renderStructuredApplication(this.application), null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(renderStructuredApplication(this.application)));
  }
}

export class InteractiveApplicationDeleteView {
  constructor(result, argv) {
    this.application = result.application;
    this.argv = argv;
  }

  async render() {
    renderInteractiveApplication(this.application);
    const deleted = await deleteApplicationInteractive(this.argv.SDK, this.application);
    process.stderr.write(deleted ? 'Application deleted\n' : 'Application was not deleted\n');
  }

  renderJSON() {}
  renderYAML() {}
}

export class InteractiveApplicationValidateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    renderValidation(this.result);
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

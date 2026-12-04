import chalk from 'chalk';
import { updateApplicationInteractive, deleteApplicationInteractive } from './interactiveModel.js';
import { createApplicationInteractive, initApplicationInteractive } from './interactiveModel.js';
import { inputFromTTY } from '../ux/input.js';
import { readInteractiveKey, moveSelection } from '../ux/interactiveNavigation.js';
import { select } from '../ux/select.js';
import { clearScreen } from '../ux/clear.js';
import { coerceKey } from '../utils/coerceKey.js';
import {
  capabilities,
  capabilityLabels,
  getAppCapabilities,
} from './capabilities.js';
import { promptMessageCapabilities } from './prompts/capabilities/message.js';
import { promptNetworkCapabilities } from './prompts/capabilities/network.js';
import { promptRTCCapabilities } from './prompts/capabilities/rtc.js';
import { promptVerifyCapabilities } from './prompts/capabilities/verify.js';
import { promptVideoCapabilities } from './prompts/capabilities/video.js';
import { promptVoiceCapabilities } from './prompts/capabilities/voice.js';

const editableCapabilities = capabilities.filter((capability) => capability !== 'vbc');
const readKey = readInteractiveKey;
const readText = (message, value) => inputFromTTY({
  message,
  value,
  onKeyPress: (key) => key.name === 'escape' ? { cancelled: true } : undefined,
});
const capabilitySummary = (app) => {
  const values = getAppCapabilities(app);
  return values.length ? values.map((value) => capabilityLabels[value]).join(', ') : 'None';
};
const improveAiEnabled = (app) => app.privacy?.improveAi ?? app.privacy?.improveAI;

const applicationLines = (app, selected, expanded) => {
  const lines = [
    `${selected ? '❯' : ' '} ${app.name} (${app.id})`,
    `  Capabilities: ${capabilitySummary(app)}`,
  ];
  if (expanded) {
    lines.push(
      `  Improve AI: ${improveAiEnabled(app) ? 'On' : 'Off'}`,
      `  Public Key: ${app.keys?.publicKey ? 'Set' : 'Not Set'}`,
    );
  }
  return lines;
};

const renderApplicationList = (apps, selected, expanded) => {
  clearScreen();
  process.stderr.write(`${chalk.bold('Applications')}\nUse ↑/↓ to move, Enter to select, +/- to expand, Esc to exit\n\n`);
  apps.forEach((app, index) => process.stderr.write(`${applicationLines(app, index === selected, expanded === index).join('\n')}\n`));
};

const renderActionMenu = (app) => {
  clearScreen();
  process.stderr.write(`${chalk.bold(app.name)} (${app.id})\n\nPress e to edit, d to delete, or Esc to return to the list\n`);
};

const renderEditor = (app, selected) => {
  const fields = [
    ['Name', app.name],
    ['Improve AI', improveAiEnabled(app) ? 'On' : 'Off'],
    ['Public key', app.keys?.publicKey ? 'Set' : 'Not Set'],
    ['Capabilities', capabilitySummary(app)],
    ['Save and return', ''],
    ['Cancel', ''],
  ];
  clearScreen();
  process.stderr.write(`${chalk.bold(`Edit ${app.name}`)}\nUse ↑/↓ or Tab to move, Enter to edit, Esc to cancel\n\n`);
  fields.forEach(([label, value], index) => process.stderr.write(`${index === selected ? '❯' : ' '} ${label}${value ? `: ${value}` : ''}\n`));
};

const configureCapability = async (capability) => ({
  messages: promptMessageCapabilities,
  networkApis: promptNetworkCapabilities,
  rtc: promptRTCCapabilities,
  verify: promptVerifyCapabilities,
  video: promptVideoCapabilities,
  voice: promptVoiceCapabilities,
}[capability]());

const editCapabilities = async (app) => {
  const selected = await select({
    message: 'Select capabilities to configure',
    items: editableCapabilities.map((value) => ({
      value,
      option: capabilityLabels[value],
      selected: getAppCapabilities(app).includes(value),
    })),
    multiple: true,
  });
  app.capabilities = { ...(app.capabilities || {}) };
  const values = selected.map(({ value }) => value);
  editableCapabilities.forEach((value) => {
    if (!values.includes(value)) app.capabilities[value] = undefined;
  });
  for (const value of values) app.capabilities[value] = await configureCapability(value);
};

export const editApplication = async (SDK, originalApplication) => {
  const original = JSON.parse(JSON.stringify(originalApplication));
  const app = JSON.parse(JSON.stringify(originalApplication));
  let selected = 0;
  while (true) {
    renderEditor(app, selected);
    const { key, str } = await readKey();
    if (key.name === 'escape') return originalApplication;
    if (key.name === 'up' || key.name === 'left' || (key.name === 'tab' && key.shift)) selected = selected > 0 ? selected - 1 : 5;
    if (key.name === 'down' || key.name === 'right' || key.name === 'tab') selected = selected < 5 ? selected + 1 : 0;
    if (key.name !== 'return' && str !== ' ') continue;
    if (selected === 0) {
      const value = await readText('Application name:', app.name);
      if (value?.cancelled) return originalApplication;
      app.name = value;
    }
    if (selected === 1) {
      app.privacy = { ...(app.privacy || {}) };
      app.privacy.improveAi = !improveAiEnabled(app);
    }
    if (selected === 2) {
      const value = await readText('Path to the public key file:', app.keys?.publicKey);
      if (value?.cancelled) return originalApplication;
      if (value) app.keys = { ...(app.keys || {}), publicKey: coerceKey('public')(value) };
    }
    if (selected === 3) await editCapabilities(app);
    if (selected === 4) return updateApplicationInteractive(SDK, original, app);
    if (selected === 5) return originalApplication;
  }
};

const renderApplication = (heading, app) => {
  clearScreen();
  process.stderr.write(`${chalk.bold(heading)}\n\n`);
  process.stderr.write(`Name: ${app.name}\nApplication ID: ${app.id}\n`);
  process.stderr.write(`Improve AI: ${improveAiEnabled(app) ? 'On' : 'Off'}\n`);
  process.stderr.write(`Private/Public Key: ${app.keys?.publicKey ? 'Set' : 'Not Set'}\n`);
  process.stderr.write(`Capabilities: ${capabilitySummary(app)}\n`);
};

const renderValidation = (result) => {
  clearScreen();
  process.stderr.write(`${chalk.bold(`Validate application ${result.application?.name || ''}`)}\n\n`);
  result.linkedNumberResults.forEach(({ number, valid }) => {
    process.stderr.write(`${valid ? '✓' : '✗'} Number ${number}: ${valid ? 'Linked' : 'Not linked'}\n`);
  });
  if (result.privateKeyProvided) {
    process.stderr.write(`${result.correctPublicKey ? '✓' : '✗'} Private and public key: ${result.correctPublicKey ? 'Valid' : 'Invalid'}\n`);
  }
  result.capabilityResults.forEach(({ capability, valid }) => {
    process.stderr.write(`${valid ? '✓' : '✗'} ${capabilityLabels[capability]} capability: ${valid ? 'Enabled' : 'Disabled'}\n`);
  });
  process.stderr.write(`\n${result.failure ? `Validation failed: ${result.failure.message}` : 'Application validation passed ✅'}\n`);
};

export class ApplicationCreateInteractiveView {
  constructor(argv) { this.argv = argv; }

  async render() {
    const result = await createApplicationInteractive(this.argv);
    renderApplication('Application created', result.application);
    if (result.dumpPrivateKey) process.stderr.write(`\nPrivate key:\n${result.application.keys.privateKey}\n`);
  }

  renderJSON() { return this.render(); }
  renderYAML() { return this.render(); }
}

export class ApplicationInitInteractiveView {
  constructor(argv) { this.argv = argv; }

  async render() {
    const result = await initApplicationInteractive(this.argv);
    renderApplication('Application created', result.application);
  }

  renderJSON() { return this.render(); }
  renderYAML() { return this.render(); }
}

export class ApplicationShowInteractiveView {
  constructor(result) { this.application = result.application; }

  render() { renderApplication('Application details', this.application); }
  renderJSON() { return this.render(); }
  renderYAML() { return this.render(); }
}

export class ApplicationUpdateInteractiveView {
  constructor(result, argv) {
    this.application = result.application;
    this.argv = argv;
  }

  async render() {
    const original = JSON.parse(JSON.stringify(this.application));
    this.application = await editApplication(this.argv.SDK, this.application);
    renderApplication(
      JSON.stringify(original) === JSON.stringify(this.application) ? 'No changes made' : 'Application updated',
      this.application,
    );
  }

  renderJSON() { return this.render(); }
  renderYAML() { return this.render(); }
}

export class ApplicationDeleteInteractiveView {
  constructor(result, argv) {
    this.application = result.application;
    this.argv = argv;
  }

  async render() {
    const deleted = await deleteApplicationInteractive(this.argv.SDK, this.application);
    clearScreen();
    process.stderr.write(deleted ? `Application ${this.application.name} deleted\n` : 'Application was not deleted\n');
  }

  renderJSON() { return this.render(); }
  renderYAML() { return this.render(); }
}

export class ApplicationValidateInteractiveView {
  constructor(result) { this.result = result; }

  render() { renderValidation(this.result); }
  renderJSON() { return this.render(); }
  renderYAML() { return this.render(); }
}

export const interactiveListApplications = async (apps, { SDK } = {}) => {
  let selected = 0;
  let expanded;
  while (apps.length) {
    renderApplicationList(apps, selected, expanded);
    const { key, str } = await readKey();
    if (key.name === 'escape') return;
    if (key.name === 'up') selected = moveSelection(selected, apps.length, 'up');
    if (key.name === 'down') selected = moveSelection(selected, apps.length, 'down');
    if (str === '+') expanded = selected;
    if (str === '-') expanded = expanded === selected ? undefined : expanded;
    if (str === 'e' || str === 'd' || key.name === 'return') {
      const result = key.name === 'return'
        ? await actionMenu(SDK, apps[selected])
        : str === 'e'
          ? { action: 'edit', app: await editApplication(SDK, apps[selected]) }
          : { action: 'delete', deleted: await deleteApplicationInteractive(SDK, apps[selected]) };
      if (result.action === 'edit') apps[selected] = result.app;
      if (result.action === 'delete' && result.deleted) {
        apps.splice(selected, 1);
        selected = Math.max(0, Math.min(selected, apps.length - 1));
      }
    }
  }
  clearScreen();
  process.stderr.write('No applications found\n');
};

const actionMenu = async (SDK, app) => {
  while (true) {
    renderActionMenu(app);
    const { key, str } = await readKey();
    if (key.name === 'escape') return { action: 'back' };
    if (str === 'e') return { action: 'edit', app: await editApplication(SDK, app) };
    if (str === 'd') return { action: 'delete', deleted: await deleteApplicationInteractive(SDK, app) };
  }
};

export { renderValidation };

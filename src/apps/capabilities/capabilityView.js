import YAML from 'yaml';
import { Client } from '@vonage/server-client';
import { displayApplication } from '../applicationView.js';

const renderJSON = (value) => console.log(JSON.stringify(value, null, 2));
const renderYAML = (value) => console.log(YAML.stringify(value));
const structuredApplication = (application) =>
  Client.transformers.snakeCaseObjectKeys(application, true, false);

export class CapabilityView {
  constructor(result) {
    this.result = result;
  }

  render() {
    displayApplication(this.result.application).forEach((line) => console.log(line));
  }

  renderJSON() {
    renderJSON(structuredApplication(this.result.application));
  }

  renderYAML() {
    renderYAML(structuredApplication(this.result.application));
  }
}

export class CapabilityRemoveView extends CapabilityView {
  render() {
    if (this.result.noCapabilities) {
      console.log('No capabilities to remove');
      return;
    }

    console.log(this.result.removed
      ? `Removed ${this.result.capabilityLabel} capability from ${this.result.application.name}`
      : `Did not remove ${this.result.capabilityLabel} capability from ${this.result.application.name}`,
    );

    console.log('');
    super.render();
  }
}

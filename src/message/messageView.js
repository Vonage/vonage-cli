import YAML from 'yaml';

export class MessageView {
  constructor(result) {
    this.result = result;
  }

  render() {
    if (this.result?.messageUUID) {
      console.log(this.result.messageUUID);
    }
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

import YAML from 'yaml';

export class MockView {
  constructor(result) {
    this.result = result;
  }

  render() {
    this.result.logs.forEach((line) => console.log(line));
  }

  renderJSON() {
    console.log(JSON.stringify({
      api: this.result.api,
      host: this.result.host,
      port: this.result.port,
      specPath: this.result.specPath,
    }, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify({
      api: this.result.api,
      host: this.result.host,
      port: this.result.port,
      specPath: this.result.specPath,
    }));
  }
}

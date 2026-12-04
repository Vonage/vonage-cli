import YAML from 'yaml';

export class TunnelView {
  constructor(result) {
    this.result = result;
  }

  render() {
    [...(this.result.warnings || []), ...(this.result.logs || [])].forEach((line) => console.log(line));

    if (this.result.failure?.kind === 'auth') {
      console.error(this.result.failure.message);
      console.error('');
      console.error('If you have not created an token, see https://dashboard.ngrok.com/get-started/your-authtoken');
      console.error('');
      console.error('Once you have created the token, add NGROK_AUTHTOKEN to your environment variables');
    }

    if (this.result.failure?.kind === 'ngrok') {
      console.error('Unable to open ngrok tunnel');
      console.log(this.result.failure.detail);
    }
  }

  renderJSON() {
    console.log(JSON.stringify({
      cancelled: this.result.cancelled || false,
      running: Boolean(this.result.logs),
    }, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify({
      cancelled: this.result.cancelled || false,
      running: Boolean(this.result.logs),
    }));
  }
}

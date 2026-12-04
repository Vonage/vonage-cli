import YAML from 'yaml';
import { dumpAclDiff } from '../ux/dumpAcl.js';
import { dumpBoolean } from '../ux/dumpYesNo.js';
import { indentLines } from '../ux/indentLines.js';

export class JwtCreateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log(this.result.token);
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

export class JwtValidateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    this.result.checks.forEach((check) => {
      switch (check.level) {
        case 'warn':
          console.warn(check.message);
          break;
        case 'acl':
          console.log(check.infoOnly
            ? check.message
            : dumpBoolean({
              value: check.diff.ok,
              trueWord: 'ACL matches',
              falseWord: 'ACL does not match',
              includeText: true,
            }));
          console.log(indentLines(dumpAclDiff(check.diff, check.infoOnly), 2));
          break;
        default:
          console.log(check.message);
      }
    });
  }

  renderJSON() {
    console.log(JSON.stringify(this.result, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result));
  }
}

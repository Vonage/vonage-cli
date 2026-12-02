import YAML from 'yaml';
import { formatFullUser, formatUserChannels } from './display.js';
import { table } from '../ux/table.js';

export class UserCreateView {
  constructor(result) {
    this.result = result;
  }

  render() {
    console.log('');
    console.log(formatFullUser(this.result.user));
    console.log('');
    console.log(formatUserChannels(this.result.user));
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.user, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.user));
  }
}

export class UserShowView extends UserCreateView {}

export class UserUpdateView extends UserCreateView {}

export class UserDeleteView {
  constructor(result) {
    this.result = result;
  }

  render() {
    if (!this.result.deleted) {
      console.log('User not deleted');
      return;
    }

    console.log('');
    console.log('User deleted');
  }

  renderJSON() {
    console.log(JSON.stringify({ deleted: this.result.deleted, user: this.result.user }, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify({ deleted: this.result.deleted, user: this.result.user }));
  }
}

export class UserListView {
  constructor(result) {
    this.result = result;
  }

  async render() {
    for (const page of this.result.pages) {
      console.log('');
      console.log(page.summaries.length === 0
        ? 'No users found'
        : await table(page.summaries));
    }

    console.log('Done Listing users');
  }

  renderJSON() {
    console.log(JSON.stringify(this.result.users, null, 2));
  }

  renderYAML() {
    console.log(YAML.stringify(this.result.users));
  }
}

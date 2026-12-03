import { runMock } from './model.js';
import { MockView } from './view.js';

export const mockController = async (argv) => {
  console.info(`Setting up mock server for ${argv.api.toUpperCase()} API`);
  return new MockView(await runMock(argv));
};

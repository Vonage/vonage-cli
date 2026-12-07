import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { ExitException } from '../../src/mvc/exitException.js';
import { withView } from '../../src/mvc/handler.js';
import { mockConsole } from '../helpers.js';

test('MVC handler', async (ctx) => {
  ctx.beforeEach(() => {
    mockConsole();
  });

  await ctx.test('renders the default view', async () => {
    const view = {
      render: mock.fn(),
      renderJSON: mock.fn(),
      renderYAML: mock.fn(),
    };

    await withView(() => view)({});

    assert.strictEqual(view.render.mock.callCount(), 1);
    assert.strictEqual(view.renderJSON.mock.callCount(), 0);
    assert.strictEqual(view.renderYAML.mock.callCount(), 0);
  });

  await ctx.test('renders JSON when requested', async () => {
    const view = {
      render: mock.fn(),
      renderJSON: mock.fn(),
      renderYAML: mock.fn(),
    };

    await withView(() => view)({ json: true });

    assert.strictEqual(view.renderJSON.mock.callCount(), 1);
    assert.strictEqual(view.render.mock.callCount(), 0);
  });

  await ctx.test('renders YAML when requested', async () => {
    const view = {
      render: mock.fn(),
      renderJSON: mock.fn(),
      renderYAML: mock.fn(),
    };

    await withView(() => view)({ yaml: true });

    assert.strictEqual(view.renderYAML.mock.callCount(), 1);
    assert.strictEqual(view.render.mock.callCount(), 0);
  });

  await ctx.test('prints usage and exits with the supplied code', async () => {
    const exit = mock.fn();
    const yargs = { getHelp: mock.fn(() => 'usage information') };

    await withView(() => {
      throw new ExitException('command failed', 22);
    })({ exit, yargs });

    assert.strictEqual(new ExitException('command failed').printUsage, true);
    assert.deepStrictEqual(exit.mock.calls[0].arguments, [22]);
    assert.deepStrictEqual(console.error.mock.calls.map((call) => call.arguments[0]), [
      'command failed',
      'usage information',
    ]);
  });

  await ctx.test('does not print usage when disabled', async () => {
    const exit = mock.fn();
    const yargs = { getHelp: mock.fn(() => 'usage information') };

    await withView(() => {
      throw new ExitException('command failed', 22, false);
    })({ exit, yargs });

    assert.deepStrictEqual(exit.mock.calls[0].arguments, [22]);
    assert.strictEqual(yargs.getHelp.mock.callCount(), 0);
    assert.deepStrictEqual(console.error.mock.calls.map((call) => call.arguments[0]), [
      'command failed',
    ]);
  });

  await ctx.test('defaults an invalid exit code to one', async () => {
    const exit = mock.fn();

    await withView(() => {
      throw new ExitException('command failed', 0);
    })({ exit });

    assert.strictEqual(new ExitException('command failed').exitCode, 1);
    assert.deepStrictEqual(exit.mock.calls[0].arguments, [1]);
  });
});

process.env.FORCE_COLOR = 0;
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { getBasicApplication } from '../../app.js';
import { mockConsole } from '../../helpers.js';

const inputFromTTYMock = mock.fn();
const confirmMock = mock.fn();
const exitMock = mock.fn();

const interactiveKey = (name = 'return') => ({ key: { name }, str: '' });

const commandBuilders = [
  '../../../src/commands/apps/create.js',
  '../../../src/commands/apps/init.js',
  '../../../src/commands/apps/show.js',
  '../../../src/commands/apps/update.js',
  '../../../src/commands/apps/delete.js',
  '../../../src/commands/apps/validate.js',
];

test('Application interactive views and routing', { concurrency: 1 }, async (ctx) => {
  ctx.mock.module('../../../src/ux/input.js', {
    namedExports: { inputFromTTY: inputFromTTYMock },
  });
  ctx.mock.module('../../../src/ux/confirm.js', {
    namedExports: { confirm: confirmMock },
  });

  const controllers = await import('../../../src/apps/applicationController.js');
  const views = await import('../../../src/apps/interactiveView.js');

  ctx.beforeEach(() => {
    mockConsole();
    inputFromTTYMock.mock.resetCalls();
    confirmMock.mock.resetCalls();
    exitMock.mock.resetCalls();
  });

  await ctx.test('routes all remaining app commands to dedicated interactive views', async () => {
    const app = getBasicApplication();
    const getApplication = mock.fn(() => Promise.resolve(app));
    const SDK = {
      applications: { getApplication },
      numbers: { getOwnedNumbers: mock.fn(() => Promise.resolve({ numbers: [] })) },
    };

    assert.ok(await controllers.createApplicationController({ interactive: true }) instanceof views.ApplicationCreateInteractiveView);
    assert.ok(await controllers.initApplicationController({ interactive: true }) instanceof views.ApplicationInitInteractiveView);
    assert.ok(await controllers.showApplicationController({ interactive: true, id: app.id, SDK }) instanceof views.ApplicationShowInteractiveView);
    assert.ok(await controllers.updateApplicationController({ interactive: true, id: app.id, SDK }) instanceof views.ApplicationUpdateInteractiveView);
    assert.ok(await controllers.deleteApplicationController({ interactive: true, id: app.id, SDK }) instanceof views.ApplicationDeleteInteractiveView);
    assert.ok(await controllers.validateApplicationController({ interactive: true, id: app.id, SDK }) instanceof views.ApplicationValidateInteractiveView);
  });

  await ctx.test('edits an application and saves the selected fields', async () => {
    const app = getBasicApplication();
    app.privacy.improveAi = false;
    const updateApplication = mock.fn(() => Promise.resolve());
    const keys = [
      interactiveKey('down'),
      interactiveKey(),
      interactiveKey('down'),
      interactiveKey('down'),
      interactiveKey('down'),
      interactiveKey(),
    ];
    inputFromTTYMock.mock.mockImplementation(() => Promise.resolve(keys.shift()));

    const view = new views.ApplicationUpdateInteractiveView(
      { application: app },
      { SDK: { applications: { updateApplication } } },
    );
    await view.render();

    assert.deepStrictEqual(updateApplication.mock.calls[0].arguments, [{
      ...app,
      privacy: { improveAi: true },
    }]);
    assert.strictEqual(inputFromTTYMock.mock.callCount(), 6);
  });

  await ctx.test('confirms before deleting an application', async () => {
    const app = getBasicApplication();
    const deleteApplication = mock.fn(() => Promise.resolve());
    confirmMock.mock.mockImplementation(() => Promise.resolve(true));

    const view = new views.ApplicationDeleteInteractiveView(
      { application: app },
      { SDK: { applications: { deleteApplication } } },
    );
    await view.render();

    assert.deepStrictEqual(confirmMock.mock.calls[0].arguments, [`Delete application ${app.name} (${app.id})?`]);
    assert.deepStrictEqual(deleteApplication.mock.calls[0].arguments, [app.id]);
  });

  await ctx.test('renders a validation dashboard and preserves the failure exit code', async () => {
    const app = getBasicApplication();
    const getApplication = mock.fn(() => Promise.resolve(app));
    const getOwnedNumbers = mock.fn(() => Promise.resolve({ count: 0, numbers: [] }));

    const { handler } = await import('../../../src/commands/apps/validate.js');
    await handler({
      interactive: true,
      id: app.id,
      SDK: { applications: { getApplication }, numbers: { getOwnedNumbers } },
      messages: true,
      exit: exitMock,
    });

    assert.deepStrictEqual(exitMock.mock.calls[0].arguments, [5]);
    assert.ok(process.stderr.write.mock.calls.some((call) => String(call.arguments[0]).includes('Validation failed: Application is missing capabilities')));
  });

  await ctx.test('declares interactive conflicts with JSON and YAML on every app command', async () => {
    for (const path of commandBuilders) {
      const { builder } = await import(path);
      let options;
      const yargs = {
        positional() { return this; },
        options(value) { options = value; return this; },
        example() { return this; },
        epilogue() { return this; },
      };
      builder(yargs);
      assert.deepStrictEqual(options.interactive.conflicts, ['json', 'yaml'], path);
    }
  });
});

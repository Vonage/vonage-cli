process.env.FORCE_COLOR = 0;
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { mockConsole } from '../../../helpers.js';
import { getBasicApplication } from '../../../app.js';

const promptMock = mock.fn();
const exitMock = mock.fn();
const yargs = mock.fn(() => ({ exit: exitMock }));

test('Capability update interactive mode', { concurrency: 1 }, async (ctx) => {
  ctx.mock.module('../../../../src/apps/prompts/capabilities/message.js', {
    namedExports: { promptMessageCapabilities: promptMock },
  });
  ctx.mock.module('yargs', { defaultExport: yargs });
  const { handler } = await import('../../../../src/commands/apps/capabilities/update/messages.js');

  ctx.beforeEach(() => {
    mockConsole();
    promptMock.mock.resetCalls();
    exitMock.mock.resetCalls();
  });

  await ctx.test('prompts and persists using the existing update model', async () => {
    const application = getBasicApplication();
    const updated = [];
    const getApplication = mock.fn(() => Promise.resolve({ ...application }));
    const updateApplication = mock.fn((value) => {
      updated.push(value);
      return Promise.resolve();
    });
    const SDK = { applications: { getApplication, updateApplication } };

    promptMock.mock.mockImplementation(() => Promise.resolve({
      version: 'v1',
      webhooks: {
        inboundUrl: { address: 'https://example.com/inbound' },
        statusUrl: { address: 'https://example.com/status' },
      },
      authenticateInboundMedia: true,
    }));

    await handler({
      SDK,
      id: application.id,
      interactive: true,
    });

    assert.strictEqual(exitMock.mock.callCount(), 0);
    assert.strictEqual(promptMock.mock.callCount(), 1);
    assert.strictEqual(getApplication.mock.callCount(), 1);
    assert.strictEqual(updateApplication.mock.callCount(), 1);
    assert.deepStrictEqual(updated[0].capabilities.messages, {
      version: 'v1',
      webhooks: {
        inboundUrl: {
          address: 'https://example.com/inbound',
          httpMethod: 'POST',
        },
        statusUrl: {
          address: 'https://example.com/status',
          httpMethod: 'POST',
        },
      },
      authenticateInboundMedia: true,
    });
  });
});

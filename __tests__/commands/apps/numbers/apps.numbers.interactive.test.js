process.env.FORCE_COLOR = 0;
import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { Client } from '@vonage/server-client';
import { getBasicApplication } from '../../../app.js';
import { getTestPhoneNumber } from '../../../numbers.js';
import { mockConsole } from '../../../helpers.js';

const confirmMock = mock.fn();
const exitMock = mock.fn();
const inputFromTTYMock = mock.fn();
const yargs = mock.fn(() => ({ exit: exitMock }));

const interactiveKey = (name = 'return') => ({
  key: { name },
  str: '',
});

test('Command: vonage apps numbers interactive', { concurrency: 1 }, async (ctx) => {
  ctx.mock.module('../../../../src/ux/confirm.js', {
    namedExports: { confirm: confirmMock },
  });
  ctx.mock.module('../../../../src/ux/input.js', {
    namedExports: { inputFromTTY: inputFromTTYMock },
  });
  ctx.mock.module('yargs', { defaultExport: yargs });

  const {
    handler: listHandler,
  } = await import('../../../../src/commands/apps/numbers/list.js');
  const {
    handler: linkHandler,
  } = await import('../../../../src/commands/apps/numbers/link.js');
  const {
    handler: unlinkHandler,
  } = await import('../../../../src/commands/apps/numbers/unlink.js');

  ctx.beforeEach(() => {
    mockConsole();
    confirmMock.mock.resetCalls();
    exitMock.mock.resetCalls();
    inputFromTTYMock.mock.resetCalls();
    inputFromTTYMock.mock.mockImplementation(() => Promise.resolve(interactiveKey()));
  });

  await ctx.test('lists linked numbers through the interactive view', async () => {
    const app = Client.transformers.camelCaseObjectKeys(getBasicApplication(), true, true);
    const number = getTestPhoneNumber();
    const appMock = mock.fn(() => Promise.resolve(app));
    const numbersMock = mock.fn(() => Promise.resolve({ count: 1, numbers: [number] }));

    await listHandler({
      id: app.id,
      interactive: true,
      SDK: {
        applications: { getApplication: appMock },
        numbers: { getOwnedNumbers: numbersMock },
      },
    });

    assert.deepStrictEqual(appMock.mock.calls[0].arguments, [app.id]);
    assert.strictEqual(numbersMock.mock.callCount(), 1);
    assert.strictEqual(inputFromTTYMock.mock.callCount(), 1);
    assert.strictEqual(console.log.mock.callCount(), 0);
  });

  await ctx.test('selects and links a number through the interactive view', async () => {
    const app = Client.transformers.camelCaseObjectKeys(getBasicApplication(), true, true);
    const number = getTestPhoneNumber();
    const appMock = mock.fn(() => Promise.resolve(app));
    let numbersCallCount = 0;
    const numbersMock = mock.fn(() => {
      numbersCallCount++;
      return Promise.resolve({
        count: 1,
        numbers: [{ ...number, ...(numbersCallCount > 2 ? { appId: app.id } : {}) }],
      });
    });
    const updateMock = mock.fn(() => Promise.resolve({ errorCode: '200' }));

    await linkHandler({
      id: app.id,
      interactive: true,
      SDK: {
        applications: { getApplication: appMock },
        numbers: { getOwnedNumbers: numbersMock, updateNumber: updateMock },
      },
    });

    assert.deepStrictEqual(updateMock.mock.calls[0].arguments, [{ ...number, appId: app.id }]);
    assert.strictEqual(inputFromTTYMock.mock.callCount(), 1);
    assert.strictEqual(confirmMock.mock.callCount(), 0);
  });

  await ctx.test('selects and unlinks a number through the interactive view', async () => {
    const app = Client.transformers.camelCaseObjectKeys(getBasicApplication(), true, true);
    const number = { ...getTestPhoneNumber(), appId: app.id };
    const appMock = mock.fn(() => Promise.resolve(app));
    const numbersMock = mock.fn(() => Promise.resolve({ count: 1, numbers: [number] }));
    const updateMock = mock.fn(() => Promise.resolve({ errorCode: '200' }));
    confirmMock.mock.mockImplementation(() => Promise.resolve(true));

    await unlinkHandler({
      id: app.id,
      interactive: true,
      SDK: {
        applications: { getApplication: appMock },
        numbers: { getOwnedNumbers: numbersMock, updateNumber: updateMock },
      },
    });

    const unlinkedNumber = { ...number };
    delete unlinkedNumber.appId;
    assert.deepStrictEqual(updateMock.mock.calls[0].arguments, [unlinkedNumber]);
    assert.strictEqual(inputFromTTYMock.mock.callCount(), 1);
    assert.deepStrictEqual(confirmMock.mock.calls[0].arguments, [`Are you sure you want to unlink ${number.msisdn} from ${app.name}?`]);
  });
});

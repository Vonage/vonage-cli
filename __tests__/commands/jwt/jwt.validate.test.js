import { mock, test } from 'node:test';
import assert from 'node:assert/strict';
import { faker } from '@faker-js/faker';
import YAML from 'yaml';
import { handler } from '../../../src/commands/jwt/validate.js';
import { mockConsole } from '../../helpers.js';
import { getTestMiddlewareArgs, testPrivateKey } from '../../common.js';
import jwt from 'jsonwebtoken';

const createToken = (claims) => jwt.sign(
  claims,
  testPrivateKey,
  {
    algorithm: 'RS256',
    header: { typ: 'JWT', alg: 'RS256' },
  },
);

const getExitArgs = () => ({
  exit: mock.fn(),
  yargs: {
    getHelp: mock.fn(() => 'usage information'),
  },
});

test('Command: vonage jwt validate', { concurrency: 1 }, async (ctx) => {
  ctx.beforeEach(() => {
    mockConsole();
  });

  await ctx.test('should validate token', async () => {
    const args = getTestMiddlewareArgs();
    const token = createToken({
      application_id: args.appId,
      exp: parseInt(Date.now() / 1000) + 3600000,
    });

    await handler({
      ...args,
      privateKey: testPrivateKey,
      token,
    });

    assert.deepStrictEqual(console.info.mock.calls[0].arguments, ['Validating JWT token']);
    assert.deepStrictEqual(console.log.mock.calls.map((call) => call.arguments), [
      ['✅ Token was signed with the correct private key'],
      ['✅ Token has not expired'],
      [`✅ Application Id [${args.appId}] matches [${args.appId}]`],
      ['✅ All checks complete! Token is valid'],
    ]);
  });

  await ctx.test('should validate with sub and acl flags', async () => {
    const args = getTestMiddlewareArgs();
    const sub = faker.string.alpha(10);
    const acl = {
      paths: {
        '/messages/*': {
          filters: {
            to: '447977271009',
          },
        },
        '/calls/*': {
          filters: {
            to: '447977271009',
          },
        },
        '/conferences/*': {},
      },
    };
    const token = createToken({
      application_id: args.appId,
      sub,
      nbf: parseInt(Date.now() / 1000) - 3600,
      acl,
    });

    await handler({
      ...args,
      sub,
      token,
      privateKey: testPrivateKey,
      acl,
    });

    const actualLog = console.log.mock.calls.map((call) => call.arguments[0]);
    assert.strictEqual(actualLog[0], '✅ Token was signed with the correct private key');
    assert.ok(actualLog.includes(`✅ Subject [${sub}] matches [${sub}]`));
    assert.ok(actualLog.includes('✅ ACL matches'));
    assert.ok(actualLog.includes('✅ All checks complete! Token is valid'));
  });

  await ctx.test('should validate token that has ACL and sub but command has no flags', async () => {
    const args = getTestMiddlewareArgs();
    const sub = faker.string.alpha(10);
    const acl = {
      paths: {
        '/messages/*': {},
        '/calls/*': {},
        '/conferences/*': {},
      },
    };
    const token = createToken({
      application_id: args.appId,
      sub,
      acl,
    });

    await handler({
      ...args,
      token,
      privateKey: testPrivateKey,
    });

    const actualLog = console.log.mock.calls.map((call) => call.arguments[0]);
    assert.ok(actualLog.includes(`ℹ️ Subject [${sub}]`));
    assert.ok(actualLog.includes('ℹ️ ACL present'));
    assert.ok(actualLog.includes('✅ All checks complete! Token is valid'));
  });

  await ctx.test('should output structured JSON', async () => {
    const args = getTestMiddlewareArgs();
    const token = createToken({ application_id: args.appId });

    await handler({
      ...args,
      token,
      privateKey: testPrivateKey,
      json: true,
    });

    const output = JSON.parse(console.log.mock.calls[0].arguments[0]);
    assert.strictEqual(output.valid, true);
    assert.strictEqual(output.decoded.application_id, args.appId);
    assert.ok(Array.isArray(output.checks));
  });

  await ctx.test('should output structured YAML', async () => {
    const args = getTestMiddlewareArgs();
    const token = createToken({ application_id: args.appId });

    await handler({
      ...args,
      token,
      privateKey: testPrivateKey,
      yaml: true,
    });

    const output = YAML.parse(console.log.mock.calls[0].arguments[0]);
    assert.strictEqual(output.valid, true);
    assert.strictEqual(output.decoded.application_id, args.appId);
  });

  await ctx.test('should exit with 22 when application id mismatches', async () => {
    const args = getTestMiddlewareArgs();
    const wrongAppId = faker.string.uuid();
    const { exit, yargs } = getExitArgs();

    await handler({
      ...args,
      privateKey: testPrivateKey,
      token: createToken({ application_id: wrongAppId }),
      exit,
      yargs,
    });

    assert.deepStrictEqual(exit.mock.calls[0].arguments, [22]);
    assert.strictEqual(yargs.getHelp.mock.callCount(), 0);
    assert.ok(console.log.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === '✅ Token was signed with the correct private key'));
    assert.ok(console.error.mock.calls.some(({ arguments: callArguments }) => callArguments[0].includes('does not match')));
  });

  await ctx.test('should exit with 22 when subject mismatches', async () => {
    const args = getTestMiddlewareArgs();
    const { exit } = getExitArgs();

    await handler({
      ...args,
      token: createToken({ application_id: args.appId, sub: 'wrong' }),
      privateKey: testPrivateKey,
      sub: 'correct',
      ...getExitArgs(),
      exit,
    });

    assert.deepStrictEqual(exit.mock.calls[0].arguments, [22]);
    assert.ok(console.log.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === '✅ Token was signed with the correct private key'));
    assert.ok(console.log.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === `✅ Application Id [${args.appId}] matches [${args.appId}]`));
    assert.ok(console.error.mock.calls.some(({ arguments: callArguments }) => callArguments[0].includes('does not match')));
  });

  await ctx.test('should exit with 127 when token is expired', async () => {
    const args = getTestMiddlewareArgs();
    const { exit } = getExitArgs();

    await handler({
      ...args,
      privateKey: testPrivateKey,
      token: createToken({
        application_id: args.appId,
        exp: parseInt(Date.now() / 1000) - 3600000,
      }),
      ...getExitArgs(),
      exit,
    });

    assert.deepStrictEqual(exit.mock.calls[0].arguments, [127]);
    assert.ok(console.log.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === '✅ Token was signed with the correct private key'));
    assert.ok(console.error.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === 'Token has expired'));
  });

  await ctx.test('should exit with 127 when token is not yet valid', async () => {
    const args = getTestMiddlewareArgs();
    const { exit } = getExitArgs();

    await handler({
      ...args,
      privateKey: testPrivateKey,
      token: createToken({
        application_id: args.appId,
        nbf: parseInt(Date.now() / 1000) + 3600,
      }),
      ...getExitArgs(),
      exit,
    });

    assert.deepStrictEqual(exit.mock.calls[0].arguments, [127]);
    assert.ok(console.log.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === '✅ Token was signed with the correct private key'));
    assert.ok(console.error.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === 'Token is not yet valid'));
  });

  await ctx.test('should exit with 22 when token is missing application id', async () => {
    const args = getTestMiddlewareArgs();
    const { exit } = getExitArgs();

    await handler({
      ...args,
      privateKey: testPrivateKey,
      token: createToken({}),
      ...getExitArgs(),
      exit,
    });

    assert.deepStrictEqual(exit.mock.calls[0].arguments, [22]);
    assert.ok(console.log.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === '✅ Token was signed with the correct private key'));
    assert.ok(console.error.mock.calls.some(({ arguments: callArguments }) => callArguments[0] === 'Application Id is not present in the token'));
  });
});

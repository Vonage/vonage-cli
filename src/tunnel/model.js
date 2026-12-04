import { makeSDKCall } from '../utils/makeSDKCall.js';
import { confirm } from '../ux/confirm.js';
import { inputFromTTY } from '../ux/input.js';
import { hideCursor, resetCursor } from '../ux/cursor.js';
import ngrok from '@ngrok/ngrok';
import { EOL } from 'os';
import dotenv from 'dotenv';
import { spinner } from '../ux/spinner.js';
import { printEmoji } from '../ux/printEmoji.js';

dotenv.config();

export const updateHooks = (config, ngrokUrl) => Object.entries(config).reduce(
  (acc, [key, value]) => {
    const varType = Array.isArray(value) ? 'array' : typeof value;
    if (varType === 'object') {
      acc[key] = updateHooks(value, ngrokUrl);
      return acc;
    }
    if (key !== 'address') {
      acc[key] = value;
      return acc;
    }
    const webhookUrl = new URL(value);
    webhookUrl.host = ngrokUrl.host;
    acc[key] = webhookUrl.toString();
    return acc;
  }, {},
);

export const openTunnel = async (argv) => {
  const warnings = [
    `${printEmoji('⚠ ⚠')} This will update the all the WebHooks for your application ${printEmoji('⚠ ⚠')}`,
    'This will cause WebHooks to directed to Ngrok instead of your servers',
    'Use caution when using with production applications.',
    'You have been warned',
    '',
  ];

  if (!await confirm('Are you sure you want to continue? [y/n]')) {
    return { cancelled: true, exitCode: 1, warnings };
  }

  const { SDK, id } = argv;
  const app = await makeSDKCall(
    SDK.applications.getApplication.bind(SDK.applications),
    'Fetching Application',
    id,
  );

  const ngrokAuth = argv.authToken
    ?? process.env.NGROK_AUTHTOKEN
    ?? process.env.NGROK_AUTH_TOKEN;

  if (!ngrokAuth && !await confirm(
    '‼️  Unable to verify the ngrok authentication token! This may cause the tunnel to not be created. Ok to proceed? [y/n]',
    { noForce: true },
  )) {
    return {
      cancelled: true,
      exitCode: 1,
      warnings,
      failure: {
        kind: 'auth',
        message: 'Cannot open ngrok tunnel without the ngrok authentication token',
      },
    };
  }

  const ngrokConfig = {
    ...(ngrokAuth ? { authtoken: ngrokAuth } : { auth_from_env: true }),
    region: argv.region,
    addr: argv.port,
    subdomain: argv.subdomain,
  };

  console.debug('Ngrok config', {
    ...ngrokConfig,
    ...(ngrokConfig.authtoken ? { authtoken: '[REDACTED]' } : {}),
  });

  const { stop, fail } = spinner({
    message: `Opening ${argv.region} ngrok tunnel to port ${argv.port}`,
  });

  let ngrokUrl;
  try {
    const forwarder = await ngrok.forward(ngrokConfig);
    ngrokUrl = new URL(forwarder.url());
    stop();
  } catch (error) {
    fail();
    console.debug('Ngrok Error', error);
    const reason = error?.body?.details?.err || error;
    return {
      warnings,
      failure: {
        kind: 'ngrok',
        message: 'Unable to open ngrok tunnel',
        detail: reason,
        exitCode: 69,
      },
    };
  }

  const updatedApp = updateHooks(app, ngrokUrl);
  await makeSDKCall(
    SDK.applications.updateApplication.bind(SDK.applications),
    'Updating application webhooks',
    updatedApp,
  );

  const logs = [
    '',
    'Ngrok is running',
    `Forwarding: ${ngrokUrl.toString()} -> ${ngrokUrl}`,
    'Web Interface: http://127.0.0.1:4040',
  ];

  hideCursor();
  process.stdout.write('Press q to quit');
  const controller = new AbortController();
  try {
    await inputFromTTY({
      signal: controller.signal,
      echo: false,
      onKeyPress: (_, str) => {
        if (str !== 'q') {
          return;
        }
        controller.abort('Shutdown');
        process.stdout.write(EOL);
      },
    });
  } catch (error) {
    if (String(error) !== 'Shutdown') {
      console.error('Unexpected error', error);
    }
  } finally {
    logs.push('');
    const shutdown = spinner({ message: 'Shutting down ngrok' });
    await ngrok.disconnect();
    await ngrok.kill();
    shutdown.stop();
  }

  await makeSDKCall(
    SDK.applications.updateApplication.bind(SDK.applications),
    'Reverting application webhooks',
    app,
  );
  resetCursor();

  return { warnings, logs };
};

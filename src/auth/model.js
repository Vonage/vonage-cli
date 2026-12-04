import chalk from 'chalk';
import { dumpCommand } from '../ux/dump.js';
import { validateApiKeyAndSecret, validatePrivateKeyAndAppId } from '../utils/validateSDKAuth.js';
import { createDirectory, writeJSONFile } from '../utils/fs.js';

const noConfigMessage = (local) => [
  `${chalk.red('error')}: No ${local ? 'local ' : ''}configuration file found`,
  '',
  `Please run ${dumpCommand('vonage auth set')} to set the configuration`,
  '',
  `${chalk.yellow('NOTE: ')}You can also provide the configuration via the command line for other commands.`,
  '      use the --help option for more information',
].join('\n');

const getCheckConfig = (argv) => {
  const { config } = argv;
  let configFile = `Global credentials found at: ${config.globalConfigFile}`;
  let configExists = config.globalConfigExists;
  let selectedConfig = config.global;

  if (config.cli.apiKey
    || config.cli.apiSecret
    || config.cli.appId
    || config.cli.privateKey
  ) {
    console.debug('CLI Arguments found');
    configFile = 'CLI arguments';
    selectedConfig = config.cli;
    configExists = true;
  }

  if (argv.local) {
    console.debug('Using local configuration');
    configExists = config.localConfigExists;
    configFile = `Local credentials found at: ${config.localConfigFile}`;
    selectedConfig = config.local;
  }

  return {
    configFile,
    configExists,
    config: { ...selectedConfig },
  };
};

export const checkAuth = async (argv) => {
  const selected = getCheckConfig(argv);
  if (!selected.configExists) {
    return {
      valid: false,
      failure: {
        message: noConfigMessage(argv.local),
        exitCode: 2,
      },
    };
  }

  let configOk = true;
  const validPrivateKey = selected.config.privateKey
    && selected.config.privateKey.startsWith('-----BEGIN PRIVATE KEY');

  if (selected.config.privateKey && !validPrivateKey) {
    console.debug('Private key is not a valid private key');
    selected.config.privateKey = 'INVALID PRIVATE KEY';
    configOk = false;
  }

  configOk = await validateApiKeyAndSecret(
    selected.config.apiKey,
    selected.config.apiSecret,
  ) && configOk;

  const checkApplication = Boolean(
    selected.config.appId && selected.config.privateKey && validPrivateKey,
  );

  if (checkApplication) {
    configOk = await validatePrivateKeyAndAppId(
      selected.config.apiKey,
      selected.config.apiSecret,
      selected.config.appId,
      selected.config.privateKey,
    ) && configOk;
  }

  return {
    valid: configOk,
    configFile: selected.configFile,
    config: selected.config,
    showAll: argv.showAll,
    checkApplication,
    failure: configOk ? undefined : {
      message: 'Configuration is not valid',
      exitCode: validPrivateKey ? 5 : 22,
    },
  };
};

const setApiKeyAndSecret = async (apiKey, apiSecret) => {
  const valid = await validateApiKeyAndSecret(apiKey, apiSecret);
  return valid ? { 'api-key': apiKey, 'api-secret': apiSecret } : false;
};

const setAppIdAndPrivateKey = async (apiKey, apiSecret, appId, privateKey) => {
  if (!appId || !privateKey) {
    console.debug('App ID and Private Key are required');
    return {};
  }

  const valid = await validatePrivateKeyAndAppId(
    apiKey,
    apiSecret,
    appId,
    privateKey,
  );
  return valid ? { 'app-id': appId, 'private-key': privateKey } : false;
};

export const setAuth = async (argv) => {
  const apiKeySecret = await setApiKeyAndSecret(
    argv.config.cli.apiKey,
    argv.config.cli.apiSecret,
  );

  if (apiKeySecret === false) {
    return {
      saved: false,
      failure: {
        message: 'Invalid API Key or Secret',
        exitCode: 5,
      },
    };
  }

  const appIdPrivateKey = await setAppIdAndPrivateKey(
    argv.config.cli.apiKey,
    argv.config.cli.apiSecret,
    argv.config.cli.appId,
    argv.config.cli.privateKey,
  );

  if (appIdPrivateKey === false) {
    return {
      saved: false,
      failure: {
        message: 'Invalid App ID or Private Key',
        exitCode: 5,
      },
    };
  }

  const auth = {
    ...apiKeySecret,
    ...appIdPrivateKey,
  };

  const configPath = argv.local
    ? argv.config.localConfigPath
    : argv.config.globalConfigPath;

  if (!argv.local && createDirectory(configPath) === false) {
    return { saved: false };
  }

  const configFile = argv.local
    ? argv.config.localConfigFile
    : argv.config.globalConfigFile;

  try {
    await writeJSONFile(
      configFile,
      auth,
      `Configuration file ${configFile} already exists. Overwrite?`,
    );

    return {
      saved: true,
      auth,
    };
  } catch {
    return {
      saved: false,
      error: 'Failed to save new configuration',
    };
  }
};

const getShowEntry = async (scope, config, exists, configFile) => {
  const hasApiKey = exists && config.apiKey && config.apiSecret;
  const hasAppId = hasApiKey && config.privateKey && config.appId;
  let valid = true;

  if (hasApiKey) {
    valid = await validateApiKeyAndSecret(
      config.apiKey,
      config.apiSecret,
    ) && valid;
  }

  if (hasAppId) {
    valid = await validatePrivateKeyAndAppId(
      config.apiKey,
      config.apiSecret,
      config.appId,
      config.privateKey,
    ) && valid;
  }

  return {
    scope,
    config,
    exists,
    configFile,
    hasApiKey,
    valid,
  };
};

export const showAuth = async (argv) => {
  const { config } = argv;
  const credentials = [config.local, config.global];

  if (argv.json || argv.yaml) {
    return {
      valid: true,
      credentials,
    };
  }

  const entries = [
    await getShowEntry('local', config.local, config.localConfigExists, config.localConfigFile),
    await getShowEntry('global', config.global, config.globalConfigExists, config.globalConfigFile),
  ];

  const valid = entries.every(({ valid }) => valid);

  return {
    valid,
    credentials,
    entries: entries.filter(({ hasApiKey }) => hasApiKey),
    failure: valid ? undefined : {
      message: 'Configuration is not valid',
      exitCode: 5,
    },
  };
};

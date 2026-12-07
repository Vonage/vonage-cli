import fetch from 'node-fetch';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'url';
import { spawn } from 'child_process';
import { spinner } from '../ux/spinner.js';
import { hideCursor, resetCursor } from '../ux/cursor.js';
import { inputFromTTY } from '../ux/input.js';
import { EOL } from 'node:os';
import { createDirectory, writeFile } from '../utils/fs.js';
import { APISpecs } from '../middleware/config.js';
import { MockView } from './mockView.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const runMock = async (argv) => {
  const { api, port, host, downloadOnly, latest } = argv;
  const logs = [];
  const mockDir = path.join(argv.config.globalConfigPath, 'mock');
  const specPath = path.join(mockDir, `${api}-spec.json`);

  try {
    createDirectory(mockDir);
  } catch (error) {
    console.error('Failed to create mock directory:', error.message);
    throw new Error('Failed to create mock directory', { cause: error });
  }

  const specExists = existsSync(specPath);
  const shouldDownload = !specExists || latest;

  if (specExists && !latest) {
    logs.push(`📋 Using cached ${api.toUpperCase()} API specification: ${specPath}`);
    if (downloadOnly) {
      logs.push('Spec already exists. Use --latest to re-download the latest version.');
      logs.push(`Spec location: ${specPath}`);
      return { api, port, host, specPath, logs };
    }
  }

  if (shouldDownload) {
    const { stop, fail } = spinner({
      message: latest
        ? `Re-downloading latest ${api.toUpperCase()} API specification`
        : `Downloading ${api.toUpperCase()} API specification`,
    });

    try {
      const response = await fetch(APISpecs[api]);
      if (!response.ok) {
        throw new Error(`Failed to download spec: ${response.status} ${response.statusText}`);
      }

      const spec = await response.json();
      await writeFile(specPath, JSON.stringify(spec, null, 2));
      stop();
      logs.push(`✅ ${latest ? 'Re-downloaded' : 'Downloaded'} ${api.toUpperCase()} API specification to ${specPath}`);
    } catch (error) {
      fail();
      console.error('Failed to download API specification:', error.message);
      throw new Error('Failed to download API specification', { cause: error });
    }
  }

  if (downloadOnly) {
    logs.push('Spec download complete. Use the spec file with your preferred mock server.');
    logs.push(`Spec saved to: ${specPath}`);
    return { api, port, host, specPath, logs };
  }

  const prismPath = path.join(__dirname, '..', '..', 'node_modules', '.bin', 'prism');
  logs.push('');
  logs.push(`🚀 Starting mock server for ${api.toUpperCase()} API`);
  logs.push(`   Host: ${host}`);
  logs.push(`   Port: ${port}`);
  logs.push(`   Spec: ${specPath}`);
  logs.push('   Using bundled Prism CLI');
  logs.push('');
  const startupLogs = [...logs];
  logs.length = 0;

  const prismProcess = spawn(prismPath, ['mock', specPath, '--port', port.toString(), '--host', host], {
    detached: true,
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  prismProcess.stderr.on('error', (error) => {
    console.error('Failed to start Prism:', error.message);
    logs.push('');
    logs.push('If you encounter issues, you can also run Prism manually:');
    logs.push(`  npx @stoplight/prism-cli mock ${specPath} --port ${port} --host ${host}`);
    throw Object.assign(new Error('Failed to start Prism mock server'), {
      view: new MockView({ logs: [...startupLogs, ...logs] }),
    });
  });

  await new Promise((resolve) => {
    prismProcess.stdout.on('data', (data) => {
      process.stderr.write(data);
      if (`${data}`.match(/listening/)) {
        resolve();
      }
    });
  });

  logs.push(`✅ Mock server is running at http://${host}:${port}`);
  logs.push('');
  logs.push('Available endpoints will be automatically generated based on the OpenAPI spec.');
  logs.push('Check the Prism output above for specific endpoint details.');
  logs.push('');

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
    logs.push('🛑 Shutting down mock server...');
    prismProcess.kill('SIGTERM');
    prismProcess.unref();
    prismProcess.ref();
    resetCursor();
    logs.push('Mock server stopped.');
  }

  return { api, port, host, specPath, logs: [...startupLogs, ...logs] };
};

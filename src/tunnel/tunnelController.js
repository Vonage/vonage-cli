import { ExitException } from '../mvc/exitException.js';
import { openTunnel } from './tunnelModel.js';
import { TunnelView } from './tunnelView.js';

export const tunnelController = async (argv) => {
  console.info(`Opening ngrok tunnel for application ${argv.id}`);
  const result = await openTunnel(argv);
  const view = new TunnelView(result);

  if (result.failure) {
    throw new ExitException('', result.failure.exitCode, false, view);
  }

  if (result.cancelled) {
    throw new ExitException('', result.exitCode, false, view);
  }

  return view;
};

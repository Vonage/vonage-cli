import { ExitException } from './exitException.js';

const renderView = (view, argv) => {
  if (argv.yaml) {
    return view.renderYAML();
  }

  if (argv.json) {
    return view.renderJSON();
  }

  return view.render();
};

export const withView = (controller) => async (argv = {}) => {
  try {
    const view = await controller(argv);
    return renderView(view, argv);
  } catch (error) {
    if (!(error instanceof ExitException)) {
      if (error.view) {
        renderView(error.view, argv);
      }
      throw error;
    }

    if (error.view) {
      await renderView(error.view, argv);
    }

    if (error.message) {
      console.error(error.message);
    }

    if (error.printUsage && argv.yargs?.getHelp) {
      console.error(await argv.yargs.getHelp());
    }

    const exitCode = error.exitCode < 1 ? 1 : error.exitCode;
    (argv.exit || process.exit)(exitCode);
  }
};

import { ExitException } from '../mvc/exitException.js';
import { checkAuth, setAuth, showAuth } from './authModel.js';
import { AuthCheckView, AuthSetView, AuthShowView } from './authView.js';

const throwFailure = (result, view) => {
  if (result.failure) {
    throw new ExitException(
      result.failure.message,
      result.failure.exitCode,
      false,
      view,
    );
  }

  return view;
};

export const checkAuthController = async (argv) => {
  console.info('Displaying auth information');
  const result = await checkAuth(argv);
  const view = result.configFile ? new AuthCheckView(result) : undefined;
  return throwFailure(result, view);
};

export const setAuthController = async (argv) => {
  const result = await setAuth(argv);
  if (result.auth) {
    console.debug('New auth information:', result.auth);
  }

  if (result.error) {
    console.error(result.error);
  }

  return throwFailure(result, new AuthSetView(result));
};

export const showAuthController = async (argv) => {
  console.info('Displaying auth information');
  const result = await showAuth(argv);
  const view = new AuthShowView(result, argv.showAll);
  return throwFailure(result, view);
};

import { dumpObject } from '../ux/dump.js';
import { ExitException } from '../mvc/exitException.js';
import { createJWT, validateJWT } from './jwtModel.js';
import { JwtCreateView, JwtValidateView } from './jwtView.js';

export const createJWTController = (argv) => {
  console.info('Creating JWT token');

  console.debug(`App ID: ${argv.appId}`);
  console.debug(`Expiry: ${argv.exp}`);
  console.debug(`TTL: ${argv.ttl}`);
  console.debug(`Subject: ${argv.sub}`);
  console.debug(`ACL: ${argv.acl}`);
  console.debug(`Claims: ${argv.claim}`);

  return new JwtCreateView(createJWT(argv));
};

export const validateJWTController = (argv) => {
  console.info('Validating JWT token');

  const result = validateJWT(argv);
  console.debug(`Decoded token: ${dumpObject(result.decoded)}`);

  const view = new JwtValidateView(result);
  if (!result.valid) {
    throw new ExitException(result.failure.message, result.failure.exitCode, false, view);
  }

  return view;
};

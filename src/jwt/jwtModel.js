import { tokenGenerate } from '@vonage/jwt';
import jwt from 'jsonwebtoken';
import { aclDiff } from '../utils/aclDiff.js';

export class ExpiredTokenError extends Error {
  constructor(message = 'Token has expired or is not yet active') {
    super(message);
    this.name = 'ExpiredTokenError';
  }
}

export class InvalidClaimError extends Error {
  constructor(message) {
    super(message);
    this.name = 'InvalidClaimError';
  }
}

const normalizeAcl = (acl) => {
  if (typeof acl !== 'string') {
    return acl;
  }

  return JSON.parse(acl);
};

const checkExpiry = (decoded) => {
  if (!decoded.exp) {
    return {
      level: 'warn',
      message: 'Token does not have an expiry date. It is good practice to include one.',
    };
  }

  if (Date.now() / 1000 < decoded.exp) {
    return {
      level: 'success',
      message: '✅ Token has not expired',
    };
  }

  throw new ExpiredTokenError('Token has expired');
};

const checkNotBefore = (decoded) => {
  if (!decoded.nbf) {
    return;
  }

  if (Date.now() / 1000 > decoded.nbf) {
    return {
      level: 'success',
      message: '✅ Token not before time is valid',
    };
  }

  throw new ExpiredTokenError('Token is not yet valid');
};

const checkApplicationId = (decoded, appId) => {
  if (!decoded.application_id) {
    throw new InvalidClaimError('Application Id is not present in the token');
  }

  if (decoded.application_id !== appId) {
    throw new InvalidClaimError(
      `Application Id [${decoded.application_id}] does not match [${appId}]`,
    );
  }

  return {
    level: 'success',
    message: `✅ Application Id [${decoded.application_id}] matches [${appId}]`,
  };
};

const checkSubject = (decoded, subject) => {
  if (!decoded.sub && !subject) {
    return;
  }

  if (decoded.sub && !subject) {
    return {
      level: 'info',
      message: `ℹ️ Subject [${decoded.sub}]`,
    };
  }

  if (decoded.sub === subject) {
    return {
      level: 'success',
      message: `✅ Subject [${decoded.sub}] matches [${subject}]`,
    };
  }

  throw new InvalidClaimError(
    `Subject [${decoded.sub}] does not match [${subject}]`,
  );
};

const checkAcl = (decoded, expectedAcl) => {
  const tokenAcl = normalizeAcl(decoded.acl);
  const requestedAcl = normalizeAcl(expectedAcl);

  if (!tokenAcl && !requestedAcl) {
    return;
  }

  const actualAcl = tokenAcl || { paths: {} };
  const comparisonAcl = requestedAcl || actualAcl;
  const comparison = aclDiff(actualAcl, comparisonAcl);

  return {
    level: 'acl',
    message: requestedAcl ? 'ACL matches' : 'ℹ️ ACL present',
    diff: comparison,
    infoOnly: !requestedAcl,
  };
};

const runValidationCheck = (checks, check) => {
  try {
    const result = check();
    if (result) {
      checks.push(result);
    }
    return;
  } catch (error) {
    if (!(error instanceof ExpiredTokenError || error instanceof InvalidClaimError)) {
      throw error;
    }

    return {
      message: error.message,
      exitCode: error instanceof ExpiredTokenError ? 127 : 22,
    };
  }
};

export const createJWT = ({ appId, privateKey, exp, ttl, sub, acl }) => ({
  token: tokenGenerate(
    appId,
    privateKey,
    {
      acl,
      exp,
      ttl,
      sub,
    },
  ),
});

export const validateJWT = ({ token, privateKey, appId, sub, acl }) => {
  const decoded = jwt.verify(
    token,
    privateKey,
    {
      algorithms: ['RS256'],
      ignoreExpiration: true,
      ignoreNotBefore: true,
    },
  );

  const checks = [
    {
      level: 'success',
      message: '✅ Token was signed with the correct private key',
    },
  ];

  const validationChecks = [
    () => checkExpiry(decoded),
    () => checkNotBefore(decoded),
    () => checkApplicationId(decoded, appId),
    () => checkSubject(decoded, sub),
    () => checkAcl(decoded, acl),
  ];

  for (const check of validationChecks) {
    const failure = runValidationCheck(checks, check);
    if (failure) {
      return {
        valid: false,
        decoded,
        checks,
        failure,
      };
    }
  }

  checks.push({
    level: 'success',
    message: '✅ All checks complete! Token is valid',
  });

  return {
    valid: true,
    decoded,
    checks,
  };
};

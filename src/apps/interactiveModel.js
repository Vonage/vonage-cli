import { confirm } from '../ux/confirm.js';
import { makeSDKCall } from '../utils/makeSDKCall.js';

export const updateApplicationInteractive = async (SDK, original, application) => {
  if (JSON.stringify(original) === JSON.stringify(application)) {
    return application;
  }

  await makeSDKCall(
    SDK.applications.updateApplication.bind(SDK.applications),
    'Updating Application',
    application,
  );

  return application;
};

export const deleteApplicationInteractive = async (SDK, application) => {
  const confirmed = await confirm(`Delete application ${application.name} (${application.id})?`);
  if (!confirmed) {
    return false;
  }

  await makeSDKCall(
    SDK.applications.deleteApplication.bind(SDK.applications),
    'Deleting application',
    application.id,
  );

  return true;
};

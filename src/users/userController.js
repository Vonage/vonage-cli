import { ExitException } from '../mvc/exitException.js';
import {
  createUser,
  showUser,
  deleteUser,
  listUsers,
  updateUser,
} from './userModel.js';
import {
  UserCreateView,
  UserShowView,
  UserDeleteView,
  UserListView,
  UserUpdateView,
} from './userView.js';

const throwFailure = (result, view) => {
  if (result.failure) {
    throw new ExitException(result.failure.message, result.failure.exitCode, false, view);
  }

  return view;
};

export const createUserController = async (argv) => {
  console.info('Creating user');
  const result = await createUser(argv);
  return throwFailure(result, result.user ? new UserCreateView(result) : undefined);
};

export const showUserController = async (argv) => {
  console.info('Showing user details');
  return new UserShowView({ user: await showUser(argv) });
};

export const deleteUserController = async (argv) => {
  console.info('Deleting user');
  return new UserDeleteView(await deleteUser(argv));
};

export const listUsersController = async (argv) => {
  console.info('List users');
  return new UserListView(await listUsers(argv));
};

export const updateUserController = async (argv) => {
  console.info('Updating user');
  const result = await updateUser(argv);
  if (result.user) {
    console.debug('User to update:', result.user);
  }
  return throwFailure(result, result.user ? new UserUpdateView(result) : undefined);
};

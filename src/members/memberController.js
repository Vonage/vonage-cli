import { ExitException } from '../mvc/exitException.js';
import {
  createMember,
  showMember,
  listMembers,
  updateMember,
} from './memberModel.js';
import {
  MemberCreateView,
  MemberShowView,
  MemberListView,
  MemberUpdateView,
} from './memberView.js';

const throwFailure = (result, view) => {
  if (result.failure) {
    throw new ExitException(result.failure.message, result.failure.exitCode, false, view);
  }
  return view;
};

export const createMemberController = async (argv) => {
  console.info('Create member');
  const result = await createMember(argv);
  return throwFailure(result, result.member ? new MemberCreateView(result) : undefined);
};

export const showMemberController = async (argv) => {
  console.info('Show member');
  return new MemberShowView({ member: await showMember(argv) });
};

export const listMembersController = async (argv) => {
  console.info('List members');
  return new MemberListView(await listMembers(argv));
};

export const updateMemberController = async (argv) => {
  console.info('Update member');
  return new MemberUpdateView(await updateMember(argv));
};

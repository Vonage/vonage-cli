import { ExitException } from '../mvc/exitException.js';
import {
  createConversation,
  deleteConversation,
  listConversations,
  showConversation,
  updateConversation,
} from './conversationModel.js';
import {
  ConversationCreateView,
  ConversationDeleteView,
  ConversationListView,
  ConversationShowView,
  ConversationUpdateView,
} from './conversationView.js';

export const createConversationController = async (argv) => {
  console.info('Creating conversation');
  const result = await createConversation(argv);
  const view = new ConversationCreateView(result);

  if (result.aborted) {
    throw new ExitException('', 1, false, view);
  }

  return view;
};

export const deleteConversationController = async (argv) => {
  console.info('Deleting conversation');
  return new ConversationDeleteView(await deleteConversation(argv));
};

export const listConversationsController = async (argv) => {
  console.info('List conversations');
  return new ConversationListView(await listConversations(argv));
};

export const showConversationController = async (argv) => {
  console.info('Showing conversation details');
  return new ConversationShowView(await showConversation(argv));
};

export const updateConversationController = async (argv) => {
  console.info('Updating conversation');
  const result = await updateConversation(argv);
  const view = new ConversationUpdateView(result);

  if (result.aborted) {
    throw new ExitException('', 1, false, view);
  }

  return view;
};

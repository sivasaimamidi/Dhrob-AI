/**
 * Conversation Store — manages messages, active conversation, and conversation list.
 */

import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { Conversation, ConversationMessage, LLMModel } from '../types';
import { saveConversation, getAllConversations, deleteConversation as dbDeleteConversation, getConversation } from '../services/db';

interface ConversationState {
  conversations: Conversation[];
  activeConversationId: string | null;
  isStreaming: boolean;
  searchQuery: string;

  // Actions
  loadConversations: () => Promise<void>;
  createConversation: (model: LLMModel) => string;
  setActiveConversation: (id: string | null) => void;
  loadConversation: (id: string) => Promise<void>;
  addMessage: (conversationId: string, message: ConversationMessage) => void;
  updateLastMessage: (conversationId: string, content: string) => void;
  finalizeStreaming: (conversationId: string) => void;
  setStreaming: (streaming: boolean) => void;
  deleteConversation: (id: string) => Promise<void>;
  renameConversation: (id: string, title: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setMessageReaction: (conversationId: string, messageId: string, reaction: 'thumbsUp' | 'thumbsDown') => void;
  regenerateLastResponse: (conversationId: string) => void;
  persistConversation: (id: string) => Promise<void>;
  getActiveConversation: () => Conversation | undefined;
}

export const useConversationStore = create<ConversationState>((set, get) => ({
  conversations: [],
  activeConversationId: null,
  isStreaming: false,
  searchQuery: '',

  loadConversations: async () => {
    const rawConversations = await getAllConversations();
    const conversations = rawConversations.map((conv) => {
      if (
        (!conv.title || conv.title.trim() === 'New Conversation') &&
        conv.messages &&
        conv.messages.length > 0
      ) {
        const firstUser = conv.messages.find((m) => m.role === 'user');
        if (firstUser && firstUser.content && firstUser.content.trim()) {
          const autoTitle = firstUser.content.trim().replace(/\n+/g, ' ').slice(0, 40);
          const updated = { ...conv, title: autoTitle, updatedAt: conv.updatedAt || Date.now() };
          saveConversation(updated).catch(console.error);
          return updated;
        }
      }
      return conv;
    });
    set({ conversations });
  },

  createConversation: (model: LLMModel) => {
    const id = uuidv4();
    const conversation: Conversation = {
      id,
      title: 'New Conversation',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      model,
      messages: [],
      pinned: false,
    };
    set((state) => ({
      conversations: [conversation, ...state.conversations],
      activeConversationId: id,
    }));
    saveConversation(conversation).catch(console.error);
    return id;
  },

  setActiveConversation: (id: string | null) => {
    set({ activeConversationId: id });
  },

  loadConversation: async (id: string) => {
    const conversation = await getConversation(id);
    if (conversation) {
      set((state) => {
        const exists = state.conversations.find((c) => c.id === id);
        if (exists) {
          return {
            conversations: state.conversations.map((c) => (c.id === id ? conversation : c)),
            activeConversationId: id,
          };
        }
        return {
          conversations: [conversation, ...state.conversations],
          activeConversationId: id,
        };
      });
    }
  },

  addMessage: (conversationId: string, message: ConversationMessage) => {
    set((state) => ({
      conversations: state.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        let newTitle = conv.title;
        if (
          message.role === 'user' &&
          (!conv.title || conv.title.trim() === 'New Conversation') &&
          message.content.trim()
        ) {
          newTitle = message.content.trim().replace(/\n+/g, ' ').slice(0, 40);
        }
        return {
          ...conv,
          title: newTitle,
          messages: [...conv.messages, message],
          updatedAt: Date.now(),
        };
      }),
    }));
  },

  updateLastMessage: (conversationId: string, content: string) => {
    set((state) => ({
      conversations: state.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        const messages = [...conv.messages];
        const lastMsg = messages[messages.length - 1];
        if (lastMsg && lastMsg.role === 'assistant') {
          messages[messages.length - 1] = { ...lastMsg, content, isStreaming: true };
        }
        return { ...conv, messages, updatedAt: Date.now() };
      }),
    }));
  },

  finalizeStreaming: (conversationId: string) => {
    set((state) => ({
      conversations: state.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        const messages = conv.messages.map((msg) => ({
          ...msg,
          isStreaming: false,
        }));
        return { ...conv, messages, updatedAt: Date.now() };
      }),
      isStreaming: false,
    }));
  },

  setStreaming: (streaming: boolean) => {
    set({ isStreaming: streaming });
  },

  deleteConversation: async (id: string) => {
    await dbDeleteConversation(id);
    set((state) => {
      const conversations = state.conversations.filter((c) => c.id !== id);
      const activeId = state.activeConversationId === id ? null : state.activeConversationId;
      return { conversations, activeConversationId: activeId };
    });
  },

  renameConversation: async (id: string, title: string) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, title, updatedAt: Date.now() } : c
      ),
    }));
    const conv = get().conversations.find((c) => c.id === id);
    if (conv) {
      await saveConversation(conv);
    }
  },

  togglePin: async (id: string) => {
    set((state) => ({
      conversations: state.conversations.map((c) =>
        c.id === id ? { ...c, pinned: !c.pinned, updatedAt: Date.now() } : c
      ),
    }));
    const conv = get().conversations.find((c) => c.id === id);
    if (conv) {
      await saveConversation(conv);
    }
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  setMessageReaction: (conversationId: string, messageId: string, reaction: 'thumbsUp' | 'thumbsDown') => {
    set((state) => ({
      conversations: state.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        const messages = conv.messages.map((msg) => {
          if (msg.id !== messageId) return msg;
          const current = msg.reactions ?? { thumbsUp: false, thumbsDown: false };
          return {
            ...msg,
            reactions: {
              thumbsUp: reaction === 'thumbsUp' ? !current.thumbsUp : false,
              thumbsDown: reaction === 'thumbsDown' ? !current.thumbsDown : false,
            },
          };
        });
        return { ...conv, messages };
      }),
    }));
  },

  regenerateLastResponse: (conversationId: string) => {
    set((state) => ({
      conversations: state.conversations.map((conv) => {
        if (conv.id !== conversationId) return conv;
        const messages = [...conv.messages];
        // Remove the last assistant message
        if (messages.length > 0 && messages[messages.length - 1].role === 'assistant') {
          messages.pop();
        }
        return { ...conv, messages, updatedAt: Date.now() };
      }),
    }));
  },

  persistConversation: async (id: string) => {
    const conv = get().conversations.find((c) => c.id === id);
    if (conv) {
      await saveConversation(conv);
    }
  },

  getActiveConversation: () => {
    const state = get();
    return state.conversations.find((c) => c.id === state.activeConversationId);
  },
}));

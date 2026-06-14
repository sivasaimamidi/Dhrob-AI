/**
 * Mini Tab Store — manages the floating mini tab popup state, anchor, and context.
 * Also manages the history panel for viewing past MiniTab conversations.
 */

import { create } from 'zustand';
import type { MiniTabMessage, SelectionAnchor, MiniTabHistoryEntry, DotMarkerPosition } from '../types';

interface MiniTabState {
  isOpen: boolean;
  anchor: SelectionAnchor | null;
  messages: MiniTabMessage[];
  isStreaming: boolean;
  selectionHash: string | null;
  dotMarkers: Map<string, DotMarkerPosition>;
  historyEntries: Map<string, MiniTabHistoryEntry>;

  // History panel state
  historyPanelOpen: boolean;
  viewingHistoryEntry: MiniTabHistoryEntry | null;

  // Actions
  openMiniTab: (anchor: SelectionAnchor, hash: string, existingMessages?: MiniTabMessage[]) => void;
  closeMiniTab: () => void;
  addMessage: (message: MiniTabMessage) => void;
  updateLastMessage: (content: string) => void;
  finalizeStreaming: () => void;
  setStreaming: (streaming: boolean) => void;
  addDotMarker: (hash: string, position: DotMarkerPosition) => void;
  removeDotMarker: (hash: string) => void;
  setDotMarkers: (markers: Map<string, DotMarkerPosition>) => void;
  setHistoryEntries: (entries: Map<string, MiniTabHistoryEntry>) => void;
  addHistoryEntry: (entry: MiniTabHistoryEntry) => void;

  // History panel actions
  toggleHistoryPanel: () => void;
  closeHistoryPanel: () => void;
  viewHistoryEntry: (entry: MiniTabHistoryEntry | null) => void;
}

export const useMiniTabStore = create<MiniTabState>((set) => ({
  isOpen: false,
  anchor: null,
  messages: [],
  isStreaming: false,
  selectionHash: null,
  dotMarkers: new Map(),
  historyEntries: new Map(),
  historyPanelOpen: false,
  viewingHistoryEntry: null,

  openMiniTab: (anchor, hash, existingMessages = []) => {
    set({
      isOpen: true,
      anchor,
      messages: existingMessages,
      selectionHash: hash,
      isStreaming: false,
    });
  },

  closeMiniTab: () => {
    set({
      isOpen: false,
      anchor: null,
      isStreaming: false,
    });
  },

  addMessage: (message) => {
    set((state) => ({
      messages: [...state.messages, message],
    }));
  },

  updateLastMessage: (content) => {
    set((state) => {
      const messages = [...state.messages];
      const lastMsg = messages[messages.length - 1];
      if (lastMsg && lastMsg.role === 'assistant') {
        messages[messages.length - 1] = { ...lastMsg, content };
      }
      return { messages };
    });
  },

  finalizeStreaming: () => {
    set({ isStreaming: false });
  },

  setStreaming: (streaming) => {
    set({ isStreaming: streaming });
  },

  addDotMarker: (hash, position) => {
    set((state) => {
      const dotMarkers = new Map(state.dotMarkers);
      dotMarkers.set(hash, position);
      return { dotMarkers };
    });
  },

  removeDotMarker: (hash) => {
    set((state) => {
      const dotMarkers = new Map(state.dotMarkers);
      dotMarkers.delete(hash);
      return { dotMarkers };
    });
  },

  setDotMarkers: (markers) => {
    set({ dotMarkers: markers });
  },

  setHistoryEntries: (entries) => {
    set({ historyEntries: entries });
  },

  addHistoryEntry: (entry) => {
    set((state) => {
      const historyEntries = new Map(state.historyEntries);
      historyEntries.set(entry.selectionHash, entry);
      return { historyEntries };
    });
  },

  toggleHistoryPanel: () => {
    set((state) => ({
      historyPanelOpen: !state.historyPanelOpen,
      viewingHistoryEntry: state.historyPanelOpen ? null : state.viewingHistoryEntry,
    }));
  },

  closeHistoryPanel: () => {
    set({ historyPanelOpen: false, viewingHistoryEntry: null });
  },

  viewHistoryEntry: (entry) => {
    set({ viewingHistoryEntry: entry });
  },
}));

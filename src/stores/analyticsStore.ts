/**
 * Analytics Store — selection heatmap data backed by IndexedDB.
 */

import { create } from 'zustand';
import type { AnalyticsEvent } from '../types';
import { saveAnalyticsEvent, getAnalyticsEvents, getAnalyticsEventsByConversation } from '../services/db';

interface HeatmapEntry {
  selectionHash: string;
  count: number;
  lastTimestamp: number;
  resolved: boolean;
}

interface AnalyticsState {
  events: AnalyticsEvent[];
  heatmap: Map<string, HeatmapEntry>;
  isLoading: boolean;

  // Actions
  loadEvents: () => Promise<void>;
  loadEventsByConversation: (conversationId: string) => Promise<void>;
  trackEvent: (event: Omit<AnalyticsEvent, 'id'>) => Promise<void>;
  buildHeatmap: () => void;
  getTopSelections: (limit: number) => HeatmapEntry[];
}

export const useAnalyticsStore = create<AnalyticsState>((set, get) => ({
  events: [],
  heatmap: new Map(),
  isLoading: false,

  loadEvents: async () => {
    set({ isLoading: true });
    const events = await getAnalyticsEvents();
    set({ events, isLoading: false });
    get().buildHeatmap();
  },

  loadEventsByConversation: async (conversationId: string) => {
    set({ isLoading: true });
    const events = await getAnalyticsEventsByConversation(conversationId);
    set({ events, isLoading: false });
    get().buildHeatmap();
  },

  trackEvent: async (event) => {
    const fullEvent: AnalyticsEvent = { ...event };
    await saveAnalyticsEvent(fullEvent);
    set((state) => ({ events: [...state.events, fullEvent] }));
    get().buildHeatmap();
  },

  buildHeatmap: () => {
    const { events } = get();
    const heatmap = new Map<string, HeatmapEntry>();

    for (const event of events) {
      if (event.eventType === 'mini_tab_query') {
        const existing = heatmap.get(event.selectionHash);
        if (existing) {
          heatmap.set(event.selectionHash, {
            ...existing,
            count: existing.count + 1,
            lastTimestamp: Math.max(existing.lastTimestamp, event.timestamp),
            resolved: event.resolved,
          });
        } else {
          heatmap.set(event.selectionHash, {
            selectionHash: event.selectionHash,
            count: 1,
            lastTimestamp: event.timestamp,
            resolved: event.resolved,
          });
        }
      }
    }

    set({ heatmap });
  },

  getTopSelections: (limit: number) => {
    const { heatmap } = get();
    return Array.from(heatmap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  },
}));

/**
 * Settings Store — all user preferences persisted to localStorage.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AppSettings, ThemeMode, LLMModel, VoiceSettings } from '../types';

const DEFAULT_VOICE_SETTINGS: VoiceSettings = {
  ttsEnabled: true,
  ttsSpeed: 1.0,
  ttsVoice: '',
  ttsLanguage: 'en-US',
  sttEngine: 'web-speech',
  ttsEngine: 'web-speech',
  autoDetectLanguage: false,
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  defaultModel: 'gemini-2.5-flash',
  voice: DEFAULT_VOICE_SETTINGS,
  miniTabTimeout: 0,
  socraticMode: false,
  quizMode: false,
  codeTraceViz: true,
  analyticsDashboard: true,
  flashcardsEnabled: true,
};

interface SettingsState extends AppSettings {
  // Actions
  setTheme: (theme: ThemeMode) => void;
  setDefaultModel: (model: LLMModel) => void;
  setVoiceSettings: (settings: Partial<VoiceSettings>) => void;
  setMiniTabTimeout: (timeout: 5000 | 30000 | 0) => void;
  setSocraticMode: (enabled: boolean) => void;
  setQuizMode: (enabled: boolean) => void;
  setCodeTraceViz: (enabled: boolean) => void;
  setAnalyticsDashboard: (enabled: boolean) => void;
  setFlashcardsEnabled: (enabled: boolean) => void;
  resetSettings: () => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      ...DEFAULT_SETTINGS,

      setTheme: (theme) => set({ theme }),
      setDefaultModel: (model) => set({ defaultModel: model }),
      setVoiceSettings: (settings) =>
        set((state) => ({
          voice: { ...state.voice, ...settings },
        })),
      setMiniTabTimeout: (timeout) => set({ miniTabTimeout: timeout }),
      setSocraticMode: (enabled) => set({ socraticMode: enabled }),
      setQuizMode: (enabled) => set({ quizMode: enabled }),
      setCodeTraceViz: (enabled) => set({ codeTraceViz: enabled }),
      setAnalyticsDashboard: (enabled) => set({ analyticsDashboard: enabled }),
      setFlashcardsEnabled: (enabled) => set({ flashcardsEnabled: enabled }),
      resetSettings: () => set(DEFAULT_SETTINGS),
    }),
    {
      name: 'dhrobai_settings',
      onRehydrateStorage: () => (state) => {
        if (state && (!state.defaultModel || !state.defaultModel.startsWith('gemini'))) {
          state.defaultModel = 'gemini-2.5-flash';
        }
      },
    }
  )
);

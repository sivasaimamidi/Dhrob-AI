/**
 * Voice Store — manages STT/TTS status and engine selection.
 */

import { create } from 'zustand';
import type { STTStatus, TTSStatus, STTEngine, TTSEngine } from '../types';

interface VoiceState {
  sttStatus: STTStatus;
  ttsStatus: TTSStatus;
  sttEngine: STTEngine;
  ttsEngine: TTSEngine;
  transcript: string;
  isMicPermissionGranted: boolean;
  isWebSpeechAvailable: boolean;
  isVoskLoaded: boolean;
  isKokoroAvailable: boolean;
  currentUtterance: string;
  isVoiceMode: boolean;
  manualStopCount: number;

  // Actions
  setSttStatus: (status: STTStatus) => void;
  setTtsStatus: (status: TTSStatus) => void;
  setSttEngine: (engine: STTEngine) => void;
  setTtsEngine: (engine: TTSEngine) => void;
  setTranscript: (transcript: string) => void;
  setMicPermission: (granted: boolean) => void;
  setWebSpeechAvailable: (available: boolean) => void;
  setVoskLoaded: (loaded: boolean) => void;
  setKokoroAvailable: (available: boolean) => void;
  setCurrentUtterance: (text: string) => void;
  setIsVoiceMode: (mode: boolean) => void;
  stopSpeaking: () => void;
  reset: () => void;
}

export const useVoiceStore = create<VoiceState>((set) => ({
  sttStatus: 'idle',
  ttsStatus: 'idle',
  sttEngine: 'web-speech',
  ttsEngine: 'web-speech',
  transcript: '',
  isMicPermissionGranted: false,
  isWebSpeechAvailable: typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window),
  isVoskLoaded: false,
  isKokoroAvailable: false,
  currentUtterance: '',
  isVoiceMode: false,
  manualStopCount: 0,

  setSttStatus: (status) => set({ sttStatus: status }),
  setTtsStatus: (status) => set({ ttsStatus: status }),
  setSttEngine: (engine) => set({ sttEngine: engine }),
  setTtsEngine: (engine) => set({ ttsEngine: engine }),
  setTranscript: (transcript) => set({ transcript }),
  setMicPermission: (granted) => set({ isMicPermissionGranted: granted }),
  setWebSpeechAvailable: (available) => set({ isWebSpeechAvailable: available }),
  setVoskLoaded: (loaded) => set({ isVoskLoaded: loaded }),
  setKokoroAvailable: (available) => set({ isKokoroAvailable: available }),
  setCurrentUtterance: (text) => set({ currentUtterance: text }),
  setIsVoiceMode: (mode) => set({ isVoiceMode: mode }),
  stopSpeaking: () => {
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    set((s) => ({ ttsStatus: 'idle', currentUtterance: '', manualStopCount: s.manualStopCount + 1 }));
  },
  reset: () => set({
    sttStatus: 'idle',
    ttsStatus: 'idle',
    transcript: '',
    currentUtterance: '',
    isVoiceMode: false,
    manualStopCount: 0,
  }),
}));

import { useEffect, useRef, useCallback } from 'react';
import { useSettingsStore } from '../../stores/settingsStore';
import { useVoiceStore } from '../../stores/voiceStore';
import { createSentenceBuffer, stripCodeForTTS } from '../../utils/sentenceBoundary';

interface TTSPlayerProps {
  content: string;
  isStreaming?: boolean;
}

export default function TTSPlayer({ content, isStreaming }: TTSPlayerProps) {
  const { voice } = useSettingsStore();
  const bufferRef = useRef(createSentenceBuffer());
  const synthRef = useRef<SpeechSynthesis | null>(
    typeof window !== 'undefined' ? window.speechSynthesis : null
  );
  const isSpeakingRef = useRef(false);
  const queueRef = useRef<string[]>([]);
  const lastProcessedLengthRef = useRef(0);

  const manualStopCount = useVoiceStore((s) => s.manualStopCount);
  const lastStopCountRef = useRef(useVoiceStore.getState().manualStopCount);
  const isManuallyStoppedRef = useRef(false);

  const processQueue = useCallback(() => {
    const run = () => {
      if (!synthRef.current || isSpeakingRef.current || queueRef.current.length === 0) {
        if (queueRef.current.length === 0 && !isSpeakingRef.current) {
          useVoiceStore.getState().setTtsStatus('idle');
        }
        return;
      }

      const text = queueRef.current.shift();
      if (!text) {
        run();
        return;
      }

      isSpeakingRef.current = true;
      useVoiceStore.getState().setTtsStatus('speaking');
      
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = useSettingsStore.getState().voice.ttsSpeed;
      
      utterance.onend = () => {
        isSpeakingRef.current = false;
        run();
      };

      utterance.onerror = (e) => {
        console.error('TTS Error:', e);
        isSpeakingRef.current = false;
        run();
      };

      synthRef.current.speak(utterance);
    };

    run();
  }, []);

  useEffect(() => {
    const isVoiceMode = useVoiceStore.getState().isVoiceMode;

    // Handle manual stop signal
    if (manualStopCount > lastStopCountRef.current) {
      lastStopCountRef.current = manualStopCount;
      isManuallyStoppedRef.current = true;
      if (synthRef.current && isSpeakingRef.current) {
        synthRef.current.cancel();
      }
      isSpeakingRef.current = false;
      queueRef.current = [];
      return;
    }
    
    if (!voice.ttsEnabled || !synthRef.current || !isVoiceMode || isManuallyStoppedRef.current) {
      if (synthRef.current && isSpeakingRef.current) {
        synthRef.current.cancel();
      }
      isSpeakingRef.current = false;
      queueRef.current = [];
      return;
    }

    const newContent = content.slice(lastProcessedLengthRef.current);
    if (!newContent) return;
    
    lastProcessedLengthRef.current = content.length;

    const sentences = bufferRef.current.addToken(newContent);
    
    if (sentences.length > 0) {
      sentences.forEach((s) => {
        const cleaned = stripCodeForTTS(s).trim();
        if (cleaned) queueRef.current.push(cleaned);
      });
      processQueue();
    }

    if (!isStreaming) {
      const remaining = bufferRef.current.flush();
      if (remaining) {
        const cleaned = stripCodeForTTS(remaining).trim();
        if (cleaned) queueRef.current.push(cleaned);
      }
      processQueue();
    }
  }, [content, isStreaming, voice.ttsEnabled, manualStopCount, processQueue]);

  // Clean up on unmount or disable
  useEffect(() => {
    const synth = synthRef.current;
    return () => {
      if (synth) {
        synth.cancel();
      }
    };
  }, []);

  return null;
}

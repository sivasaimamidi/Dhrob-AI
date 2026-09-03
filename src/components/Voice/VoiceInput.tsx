import { useState, useEffect, useCallback, useRef } from 'react';
import { useVoiceStore } from '../../stores/voiceStore';

interface SpeechRecognitionEvent {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: {
      isFinal: boolean;
      [index: number]: {
        transcript: string;
      };
    };
  };
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

interface SpeechRecognition {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface VoiceInputProps {
  onTranscript: (text: string) => void;
  disabled?: boolean;
}

export default function VoiceInput({ onTranscript, disabled }: VoiceInputProps) {
  const sttStatus = useVoiceStore((s) => s.sttStatus);
  const setSttStatus = useVoiceStore((s) => s.setSttStatus);
  const isWebSpeechAvailable = useVoiceStore((s) => s.isWebSpeechAvailable);
  const [error, setError] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const onTranscriptRef = useRef(onTranscript);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
  }, [onTranscript]);

  useEffect(() => {
    if (typeof window !== 'undefined' && isWebSpeechAvailable) {
      const windowClass = window as unknown as {
        SpeechRecognition?: new () => SpeechRecognition;
        webkitSpeechRecognition?: new () => SpeechRecognition;
      };
      const SpeechRecognition = windowClass.SpeechRecognition || windowClass.webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'en-US';

        recognitionRef.current.onstart = () => {
          setSttStatus('listening');
          setError(null);
        };

        recognitionRef.current.onresult = (event: SpeechRecognitionEvent) => {
          let finalTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript;
            }
          }
          if (finalTranscript) {
            onTranscriptRef.current(finalTranscript);
          }
        };

        recognitionRef.current.onerror = (event: SpeechRecognitionErrorEvent) => {
          console.error('Speech recognition error', event.error);
          setSttStatus('error');
          setError('Microphone error');
        };

        recognitionRef.current.onend = () => {
          setSttStatus('idle');
        };
      }
    }

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch {
          // Ignore
        }
      }
    };
  }, [isWebSpeechAvailable, setSttStatus]);

  const toggleListening = useCallback(() => {
    if (!recognitionRef.current) return;

    if (sttStatus === 'listening') {
      recognitionRef.current.stop();
    } else {
      try {
        useVoiceStore.getState().setIsVoiceMode(true);
        recognitionRef.current.start();
      } catch (err) {
        console.error('Failed to start recognition:', err);
      }
    }
  }, [sttStatus]);

  if (!isWebSpeechAvailable) {
    return null; // Don't show mic button if API not supported
  }

  return (
    <button
      onClick={toggleListening}
      disabled={disabled}
      className={`p-2.5 flex-shrink-0 rounded-lg transition-colors ${
        sttStatus === 'listening'
          ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400 animate-pulse'
          : 'text-surface-500 hover:bg-surface-100 dark:hover:bg-surface-800 hover:text-brand-600'
      }`}
      aria-label={sttStatus === 'listening' ? 'Stop listening' : 'Start voice input'}
      title={error || (sttStatus === 'listening' ? 'Listening...' : 'Voice input')}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2a3 3 0 00-3 3v7a3 3 0 006 0V5a3 3 0 00-3-3z" />
        <path d="M19 10v2a7 7 0 01-14 0v-2M12 19v4M8 23h8" />
      </svg>
    </button>
  );
}

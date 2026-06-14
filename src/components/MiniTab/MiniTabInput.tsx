import { useState, useRef, useEffect, useCallback } from 'react';
import VoiceInput from '../Voice/VoiceInput';

interface MiniTabInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
}

export default function MiniTabInput({ onSend, disabled }: MiniTabInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Auto-resize
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 100)}px`;
    }
  }, [input]);

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setInput('');
  }, [input, disabled, onSend]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit();
      }
    },
    [handleSubmit]
  );

  return (
    <div className="minitab-input-area px-3 py-2">
      <div className="flex items-end gap-2">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask about this selection..."
          className="minitab-textarea flex-1 text-sm bg-transparent border-0 outline-none resize-none min-h-[32px] max-h-[100px]"
          rows={1}
          disabled={disabled}
          dir="auto"
          id="minitab-input"
          aria-label="Mini tab question input"
        />
        <VoiceInput
          onTranscript={(text) => setInput((prev) => prev + (prev && !prev.endsWith(' ') ? ' ' : '') + text)}
          disabled={disabled}
        />
        <button
          onClick={handleSubmit}
          disabled={!input.trim() || disabled}
          className="minitab-send-btn flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          aria-label="Send mini tab message"
          id="minitab-send-button"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
          </svg>
        </button>
      </div>
    </div>
  );
}

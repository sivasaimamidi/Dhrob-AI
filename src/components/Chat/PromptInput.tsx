import { useState, useRef, useCallback, useEffect } from 'react';
import VoiceInput from '../Voice/VoiceInput';
import { useVoiceStore } from '../../stores/voiceStore';
import { useMiniTabStore } from '../../stores/miniTabStore';
import { useConversationStore } from '../../stores/conversationStore';

interface PromptInputProps {
  onSend: (content: string) => void;
  disabled?: boolean;
  onStop?: () => void;
  onRegenerate?: () => void;
  isStreaming?: boolean;
}

export default function PromptInput({ onSend, disabled, onStop, onRegenerate, isStreaming }: PromptInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const toggleHistoryPanel = useMiniTabStore((s) => s.toggleHistoryPanel);
  const historyEntries = useMiniTabStore((s) => s.historyEntries);
  const activeConversationId = useConversationStore((s) => s.activeConversationId);

  // Count history entries for current conversation
  const historyCount = Array.from(historyEntries.values()).filter(
    (e) => !activeConversationId || e.conversationId === activeConversationId
  ).length;

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [input]);

  const handleSubmit = useCallback(() => {
    const trimmed = input.trim();
    if (!trimmed || disabled) return;
    
    // If sending via typing, disable voice mode for this response
    useVoiceStore.getState().setIsVoiceMode(false);
    
    onSend(trimmed);
    setInput('');
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
    }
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

  const handleTranscript = useCallback((text: string) => {
    setInput((prev) => prev + (prev && !prev.endsWith(' ') ? ' ' : '') + text);
  }, []);

  return (
    <div style={{
      flexShrink: 0,
      borderTop: '1px solid rgba(124,58,237,0.15)',
      background: 'linear-gradient(135deg, rgba(30,15,70,0.6), rgba(5,4,20,0.8))',
      backdropFilter: 'blur(30px)',
      WebkitBackdropFilter: 'blur(30px)',
    }}>
      <div style={{ maxWidth: 768, margin: '0 auto', padding: '14px 20px' }}>
        {/* Action buttons */}
        {(onRegenerate || isStreaming) && (
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>
            {isStreaming && onStop ? (
              <button
                onClick={onStop}
                style={{
                  padding: '6px 14px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6,
                  background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)',
                  borderRadius: 8, color: 'rgba(200,180,255,0.7)', cursor: 'pointer', fontFamily: '"Inter", sans-serif',
                }}
                id="stop-generation-button"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="6" width="12" height="12" rx="2" /></svg>
                Stop
              </button>
            ) : onRegenerate ? (
              <button
                onClick={onRegenerate}
                style={{
                  padding: '6px 14px', fontSize: 11, display: 'flex', alignItems: 'center', gap: 6,
                  background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.2)',
                  borderRadius: 8, color: 'rgba(200,180,255,0.7)', cursor: 'pointer', fontFamily: '"Inter", sans-serif',
                }}
                id="regenerate-button"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M1 4v6h6M23 20v-6h-6" />
                  <path d="M20.49 9A9 9 0 005.64 5.64L1 10m22 4l-4.64 4.36A9 9 0 013.51 15" />
                </svg>
                Regenerate
              </button>
            ) : null}
          </div>
        )}

        {/* Input area */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 12 }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask Dhrob AI anything..."
            style={{
              flex: 1,
              border: 'none',
              background: 'transparent',
              color: 'rgba(220,210,255,0.9)',
              fontFamily: '"Inter", sans-serif',
              fontSize: 14,
              fontWeight: 300,
              lineHeight: 1.6,
              resize: 'none',
              minHeight: 44,
              maxHeight: 200,
              outline: 'none',
              padding: 0,
            }}
            rows={1}
            disabled={disabled}
            dir="auto"
            id="prompt-input"
            aria-label="Chat message input"
          />
          <VoiceInput
            onTranscript={handleTranscript}
            disabled={disabled}
          />

          {/* MiniTab History Button */}
          <button
            onClick={toggleHistoryPanel}
            style={{
              width: 36,
              height: 36,
              borderRadius: '50%',
              background: historyCount > 0 ? 'rgba(13,148,136,0.15)' : 'rgba(124,58,237,0.08)',
              border: `1px solid ${historyCount > 0 ? 'rgba(13,148,136,0.35)' : 'rgba(124,58,237,0.15)'}`,
              color: historyCount > 0 ? '#0D9488' : 'rgba(155,120,255,0.4)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              position: 'relative',
              transition: 'all 0.2s ease',
            }}
            aria-label={`MiniTab history (${historyCount} conversations)`}
            id="minitab-history-button"
            title="MiniTab History"
            onMouseEnter={e => {
              (e.currentTarget as HTMLElement).style.background = historyCount > 0 ? 'rgba(13,148,136,0.25)' : 'rgba(124,58,237,0.15)';
              (e.currentTarget as HTMLElement).style.borderColor = historyCount > 0 ? 'rgba(13,148,136,0.5)' : 'rgba(124,58,237,0.3)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLElement).style.background = historyCount > 0 ? 'rgba(13,148,136,0.15)' : 'rgba(124,58,237,0.08)';
              (e.currentTarget as HTMLElement).style.borderColor = historyCount > 0 ? 'rgba(13,148,136,0.35)' : 'rgba(124,58,237,0.15)';
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            {historyCount > 0 && (
              <span style={{
                position: 'absolute',
                top: -4,
                right: -4,
                width: 18,
                height: 18,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #0D9488, #0F766E)',
                color: '#fff',
                fontSize: 10,
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(13,148,136,0.4)',
                border: '2px solid #04040f',
              }}>
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>

          <button
            onClick={handleSubmit}
            disabled={!input.trim() || disabled}
            style={{
              width: 36, height: 36,
              borderRadius: '50%',
              background: '#000',
              boxShadow: '0 4px 16px rgba(39,243,169,0.18)',
              border: '1px solid #30463C',
              color: '#27F3A9',
              cursor: !input.trim() || disabled ? 'default' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
              opacity: !input.trim() || disabled ? 0.4 : 1,
              transition: 'all 0.2s ease',
            }}
            aria-label="Send message"
            id="send-button"
            onMouseEnter={e => { if (input.trim() && !disabled) (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 24px rgba(39,243,169,0.32)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(39,243,169,0.18)'; }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </button>
        </div>

        <p style={{ fontSize: 11, color: 'rgba(155,120,255,0.2)', textAlign: 'center', marginTop: 8 }}>
          Dhrob AI may produce inaccurate information. Select any text in responses to ask follow-up questions.
        </p>
      </div>
    </div>
  );
}


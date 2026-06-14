import { useConversationStore } from '../../stores/conversationStore';
import SelectionDetector from '../MiniTab/SelectionDetector';
import MarkdownRenderer from './MarkdownRenderer';
import TTSPlayer from '../Voice/TTSPlayer';
import type { ConversationMessage } from '../../types';

interface MessageBubbleProps {
  message: ConversationMessage;
  conversationId: string;
}

export default function MessageBubble({ message, conversationId }: MessageBubbleProps) {
  const setMessageReaction = useConversationStore((s) => s.setMessageReaction);

  const isUser = message.role === 'user';

  return (
    <div
      style={{ display: 'flex', gap: 12, justifyContent: isUser ? 'flex-end' : 'flex-start' }}
      data-message-id={message.id}
    >
      {/* Content */}
      <div style={isUser ? {
        maxWidth: '65%',
        background: 'linear-gradient(135deg, rgba(50,25,110,0.35), rgba(8,6,30,0.7))',
        border: '1px solid rgba(124,58,237,0.2)',
        borderRadius: '12px 12px 2px 12px',
        padding: '12px 16px',
        fontSize: 14,
        color: 'rgba(230,220,255,0.95)',
        lineHeight: 1.65,
      } : {
        maxWidth: '82%',
        fontSize: 14,
        color: 'rgba(230,220,255,0.88)',
        lineHeight: 1.75,
      }}>
        {/* AI label */}
        {!isUser && (
          <div style={{ fontSize: 9, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(39,243,169,0.5)', marginBottom: 6, fontWeight: 500 }}>
            DHROB AI
          </div>
        )}

        {isUser ? (
          <p style={{ whiteSpace: 'pre-wrap', margin: 0 }} dir="auto">{message.content}</p>
        ) : (
          <SelectionDetector conversationId={conversationId} messageId={message.id}>
            <div className="prose prose-sm prose-invert max-w-none" style={{ fontSize: 14, lineHeight: 1.75 }}>
              <MarkdownRenderer
                content={message.content}
                messageId={message.id}
                isStreaming={message.isStreaming}
              />
            </div>
            <TTSPlayer content={message.content} isStreaming={message.isStreaming} />
          </SelectionDetector>
        )}

        {/* Reactions (assistant messages only) */}
        {!isUser && !message.isStreaming && message.content && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 10, paddingTop: 10, borderTop: '1px solid rgba(124,58,237,0.1)' }}>
            <button
              onClick={() => setMessageReaction(conversationId, message.id, 'thumbsUp')}
              style={{ padding: 4, background: 'none', border: 'none', cursor: 'pointer', color: message.reactions?.thumbsUp ? '#27F3A9' : 'rgba(155,120,255,0.3)', borderRadius: 4, transition: 'color 0.2s' }}
              aria-label="Thumbs up"
              id={`reaction-up-${message.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={message.reactions?.thumbsUp ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 9V5a3 3 0 00-3-3l-4 9v11h11.28a2 2 0 002-1.7l1.38-9a2 2 0 00-2-2.3zM7 22H4a2 2 0 01-2-2v-7a2 2 0 012-2h3" />
              </svg>
            </button>
            <button
              onClick={() => setMessageReaction(conversationId, message.id, 'thumbsDown')}
              style={{ padding: 4, background: 'none', border: 'none', cursor: 'pointer', color: message.reactions?.thumbsDown ? '#ef4444' : 'rgba(155,120,255,0.3)', borderRadius: 4, transition: 'color 0.2s' }}
              aria-label="Thumbs down"
              id={`reaction-down-${message.id}`}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill={message.reactions?.thumbsDown ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 15v4a3 3 0 003 3l4-9V2H5.72a2 2 0 00-2 1.7l-1.38 9a2 2 0 002 2.3zm7-13h2.67A2.31 2.31 0 0122 4v7a2.31 2.31 0 01-2.33 2H17" />
              </svg>
            </button>
            {message.model && (
              <span style={{ marginLeft: 'auto', fontSize: 10, color: 'rgba(155,120,255,0.25)' }}>
                {message.model}
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

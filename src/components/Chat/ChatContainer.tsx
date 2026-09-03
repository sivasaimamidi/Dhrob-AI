import { useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { useConversationStore } from '../../stores/conversationStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { useMiniTabStore } from '../../stores/miniTabStore';
import { streamChat, generateTitle } from '../../services/llm';
import { getMiniTabHistoryByConversation } from '../../services/db';
import MessageBubble from './MessageBubble';
import PromptInput from './PromptInput';
import StreamingIndicator from './StreamingIndicator';
import MiniTabPopup from '../MiniTab/MiniTabPopup';
import MiniTabHistoryPanel from '../MiniTab/MiniTabHistoryPanel';
import MiniTabHistoryViewer from '../MiniTab/MiniTabHistoryViewer';
import type { ConversationMessage, MiniTabHistoryEntry } from '../../types';

export default function ChatContainer() {
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const conversations = useConversationStore((s) => s.conversations);
  const activeConversationId = useConversationStore((s) => s.activeConversationId);
  const isStreaming = useConversationStore((s) => s.isStreaming);
  const addMessage = useConversationStore((s) => s.addMessage);
  const updateLastMessage = useConversationStore((s) => s.updateLastMessage);
  const finalizeStreaming = useConversationStore((s) => s.finalizeStreaming);
  const setStreaming = useConversationStore((s) => s.setStreaming);
  const createConversation = useConversationStore((s) => s.createConversation);
  const persistConversation = useConversationStore((s) => s.persistConversation);
  const renameConversation = useConversationStore((s) => s.renameConversation);
  const regenerateLastResponse = useConversationStore((s) => s.regenerateLastResponse);
  const defaultModel = useSettingsStore((s) => s.defaultModel);
  const setHistoryEntries = useMiniTabStore((s) => s.setHistoryEntries);
  const setDotMarkers = useMiniTabStore((s) => s.setDotMarkers);

  const activeConversation = conversations.find((c) => c.id === activeConversationId);
  const messages = activeConversation?.messages ?? [];

  // Load MiniTab history when active conversation changes
  useEffect(() => {
    if (!activeConversationId) return;
    (async () => {
      try {
        const entries = await getMiniTabHistoryByConversation(activeConversationId);
        const entryMap = new Map<string, MiniTabHistoryEntry>();
        const markerMap = new Map<string, typeof entries[0]['dotMarkerPos']>();
        for (const entry of entries) {
          entryMap.set(entry.selectionHash, entry);
          markerMap.set(entry.selectionHash, entry.dotMarkerPos);
        }
        setHistoryEntries(entryMap);
        setDotMarkers(markerMap);
      } catch (err) {
        console.error('Failed to load MiniTab history:', err);
      }
    })();
  }, [activeConversationId, setHistoryEntries, setDotMarkers]);

  const lastMessageContent = messages[messages.length - 1]?.content;

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length, lastMessageContent]);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const handleSend = useCallback(async (content: string, images?: string[]) => {
    let conversationId = activeConversationId;

    // Create new conversation if none exists
    if (!conversationId) {
      conversationId = createConversation(defaultModel);
      navigate(`/chat/${conversationId}`, { replace: true });
    }

    const messageText = content || (images && images.length > 0 ? 'Describe and analyze this image in detail.' : '');

    // Add user message
    const userMessage: ConversationMessage = {
      id: uuidv4(),
      role: 'user',
      content: messageText,
      images: images && images.length > 0 ? images : undefined,
      timestamp: Date.now(),
    };
    addMessage(conversationId, userMessage);

    // Add empty assistant message placeholder
    const assistantMessage: ConversationMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
      model: defaultModel,
      isStreaming: true,
    };
    addMessage(conversationId, assistantMessage);

    // Start streaming
    setStreaming(true);
    abortControllerRef.current = new AbortController();

    const currentMessages = useConversationStore.getState().conversations.find(
      (c) => c.id === conversationId
    )?.messages ?? [];

    // Inject system prompt to enforce concise, well-researched answers
    const messagesToStream = currentMessages.filter((m) => !m.isStreaming);
    const systemPromptMessage: ConversationMessage = {
      id: 'system',
      role: 'system',
      content: 'You are an advanced AI assistant. Before answering, conduct thorough internal research. Your final answer MUST be well-structured, directly addressing the user\'s intent, and extremely concise but high-value. Eliminate fluff, long introductions, and overly verbose context. Use bullet points and paragraphs for readability. Provide only the most valuable information.',
      timestamp: Date.now(),
    };

    await streamChat(
      [systemPromptMessage, ...messagesToStream],
      defaultModel,
      {
        onToken: (token) => {
          const conv = useConversationStore.getState().conversations.find(
            (c) => c.id === conversationId
          );
          const lastMsg = conv?.messages[conv.messages.length - 1];
          if (lastMsg) {
            updateLastMessage(conversationId!, (lastMsg.content || '') + token);
          }
        },
        onComplete: async () => {
          finalizeStreaming(conversationId!);
          await persistConversation(conversationId!);

          // Generate or refine AI title after response completes
          const conv = useConversationStore.getState().conversations.find(
            (c) => c.id === conversationId
          );
          if (conv && conv.messages.length >= 2) {
            try {
              const title = await generateTitle(conv.messages, defaultModel);
              if (title && title.trim() && title !== 'New Conversation') {
                await renameConversation(conversationId!, title.trim());
              }
            } catch (err) {
              console.warn('AI title generation skipped:', err);
            }
          }
        },
        onError: (error) => {
          updateLastMessage(conversationId!, `⚠️ ${error}`);
          finalizeStreaming(conversationId!);
        },
      },
      abortControllerRef.current.signal
    );
  }, [activeConversationId, defaultModel, addMessage, updateLastMessage, finalizeStreaming, setStreaming, createConversation, navigate, persistConversation, renameConversation]);

  const handleStop = useCallback(() => {
    abortControllerRef.current?.abort();
    if (activeConversationId) {
      finalizeStreaming(activeConversationId);
    }
  }, [activeConversationId, finalizeStreaming]);

  const handleRegenerate = useCallback(async () => {
    if (!activeConversationId) return;

    // Get the last user message before removing assistant response
    const conv = conversations.find((c) => c.id === activeConversationId);
    if (!conv) return;

    const lastUserMsg = [...conv.messages].reverse().find((m) => m.role === 'user');
    if (!lastUserMsg) return;

    regenerateLastResponse(activeConversationId);

    // Re-send the last user message
    setTimeout(() => {
      handleSend(lastUserMsg.content);
    }, 100);
  }, [activeConversationId, conversations, regenerateLastResponse, handleSend]);

  // Empty state
  if (!activeConversationId || messages.length === 0) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 24px' }}>
          <div style={{ textAlign: 'center', maxWidth: 420 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16, margin: '0 auto 24px',
              background: 'linear-gradient(135deg, rgba(60,30,120,0.6), rgba(10,8,35,0.9))',
              border: '1px solid rgba(124,58,237,0.3)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 30px rgba(124,58,237,0.15)',
            }}>
              <span style={{ color: '#27F3A9', fontSize: 22, fontWeight: 600 }}>D</span>
            </div>
            <h2 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.8rem)', fontWeight: 300, color: '#fff', marginBottom: 8, letterSpacing: '-0.02em' }}>
              How can I help you?
            </h2>
            <p style={{ fontSize: 13, color: 'rgba(155,120,255,0.35)', marginBottom: 32, lineHeight: 1.6 }}>
              Ask anything. Select text in responses to ask inline follow-ups.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 10 }}>
              {[
                'Explain React hooks',
                'Write a Python sort',
                'Debug this code',
                'Teach me calculus',
              ].map((suggestion) => (
                <button
                  key={suggestion}
                  onClick={() => handleSend(suggestion)}
                  disabled={isStreaming}
                  style={{
                    padding: '10px 14px',
                    background: 'rgba(124,58,237,0.06)',
                    border: '1px solid rgba(124,58,237,0.12)',
                    borderRadius: 8,
                    fontSize: 12,
                    color: 'rgba(180,160,255,0.45)',
                    cursor: 'pointer',
                    fontFamily: '"Inter", sans-serif',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                  }}
                  onMouseEnter={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(39,243,169,0.25)'; (e.currentTarget as HTMLElement).style.color = 'rgba(39,243,169,0.6)'; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.borderColor = 'rgba(124,58,237,0.12)'; (e.currentTarget as HTMLElement).style.color = 'rgba(180,160,255,0.45)'; }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        </div>
        <PromptInput onSend={handleSend} disabled={isStreaming} />

        {/* Mini Tab History Panel */}
        <MiniTabHistoryPanel />

        {/* Mini Tab History Viewer */}
        <MiniTabHistoryViewer />
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px 16px', scrollBehavior: 'smooth' }}>
        <div style={{ maxWidth: 768, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
          {messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              conversationId={activeConversationId}
            />
          ))}
          {isStreaming && <StreamingIndicator />}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <PromptInput
        onSend={handleSend}
        disabled={isStreaming}
        onStop={handleStop}
        onRegenerate={messages.length >= 2 && !isStreaming ? handleRegenerate : undefined}
        isStreaming={isStreaming}
      />

      {/* Mini Tab Popup */}
      <MiniTabPopup />

      {/* Mini Tab History Panel */}
      <MiniTabHistoryPanel />

      {/* Mini Tab History Viewer */}
      <MiniTabHistoryViewer />
    </div>
  );
}

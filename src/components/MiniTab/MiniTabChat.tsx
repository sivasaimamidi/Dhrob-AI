import { useRef, useEffect, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useMiniTabStore } from '../../stores/miniTabStore';
import { useConversationStore } from '../../stores/conversationStore';
import { useSettingsStore } from '../../stores/settingsStore';
import { streamMiniTabChat } from '../../services/llm';
import { saveMiniTabHistory } from '../../services/db';
import MiniTabInput from './MiniTabInput';
import MarkdownRenderer from '../Chat/MarkdownRenderer';
import type { MiniTabMessage, MiniTabContext, MiniTabHistoryEntry } from '../../types';

export default function MiniTabChat() {
  const messages = useMiniTabStore((s) => s.messages);
  const isStreaming = useMiniTabStore((s) => s.isStreaming);
  const anchor = useMiniTabStore((s) => s.anchor);
  const selectionHash = useMiniTabStore((s) => s.selectionHash);
  const addMessage = useMiniTabStore((s) => s.addMessage);
  const updateLastMessage = useMiniTabStore((s) => s.updateLastMessage);
  const setStreaming = useMiniTabStore((s) => s.setStreaming);
  const finalizeStreaming = useMiniTabStore((s) => s.finalizeStreaming);
  const addDotMarker = useMiniTabStore((s) => s.addDotMarker);
  const addHistoryEntry = useMiniTabStore((s) => s.addHistoryEntry);

  const activeConversation = useConversationStore((s) => {
    return s.conversations.find((c) => c.id === s.activeConversationId);
  });
  const activeConversationId = useConversationStore((s) => s.activeConversationId);
  const defaultModel = useSettingsStore((s) => s.defaultModel);
  const socraticMode = useSettingsStore((s) => s.socraticMode);

  const scrollRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  // Scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const persistHistory = useCallback(async (msgs: MiniTabMessage[]) => {
    if (!selectionHash || !anchor || !activeConversationId) return;

    const entry: MiniTabHistoryEntry = {
      conversationId: activeConversationId,
      selectionHash,
      selectedText: anchor.selectedText,
      lineNumber: 0,
      messages: msgs,
      createdAt: Date.now(),
      dotMarkerPos: {
        messageId: anchor.messageId,
        charOffset: 0,
        selectionLength: anchor.selectedText.length,
      },
    };

    try {
      await saveMiniTabHistory(entry);
      addHistoryEntry(entry);
      addDotMarker(selectionHash, entry.dotMarkerPos);
    } catch (err) {
      console.error('Failed to persist mini tab history:', err);
    }
  }, [selectionHash, anchor, activeConversationId, addHistoryEntry, addDotMarker]);

  const handleSend = useCallback(async (content: string) => {
    if (!anchor || !activeConversation) return;

    // Add user message
    const userMsg: MiniTabMessage = {
      id: uuidv4(),
      role: 'user',
      content,
      timestamp: Date.now(),
    };
    addMessage(userMsg);

    // Add assistant placeholder
    const assistantMsg: MiniTabMessage = {
      id: uuidv4(),
      role: 'assistant',
      content: '',
      timestamp: Date.now(),
    };
    addMessage(assistantMsg);
    setStreaming(true);
    abortRef.current = new AbortController();

    const currentMessages = useMiniTabStore.getState().messages;
    const context: MiniTabContext = {
      fullConversation: activeConversation.messages,
      fullCodeBlock: anchor.codeBlockContent,
      selectedText: anchor.selectedText,
      selectionCharOffset: 0,
      miniTabHistory: currentMessages.slice(0, -1),
      mode: 'text',
    };

    await streamMiniTabChat(
      context,
      content,
      defaultModel,
      socraticMode,
      {
        onToken: (token) => {
          const state = useMiniTabStore.getState();
          const lastMsg = state.messages[state.messages.length - 1];
          if (lastMsg) {
            updateLastMessage((lastMsg.content || '') + token);
          }
        },
        onComplete: async () => {
          finalizeStreaming();
          const finalMessages = useMiniTabStore.getState().messages;
          await persistHistory(finalMessages);
        },
        onError: (error) => {
          updateLastMessage(`⚠️ ${error}`);
          finalizeStreaming();
        },
      },
      abortRef.current.signal
    );
  }, [anchor, activeConversation, defaultModel, socraticMode, addMessage, updateLastMessage, setStreaming, finalizeStreaming, persistHistory]);

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-3 space-y-3 scrollbar-hide min-h-[60px] minitab-messages">
        {messages.length === 0 ? (
          <p className="text-xs minitab-placeholder text-center py-4">
            Ask a follow-up question about the selected text
          </p>
        ) : (
          messages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[90%] rounded-xl px-3 py-2 text-sm ${
                  msg.role === 'user'
                    ? 'minitab-msg-user'
                    : 'minitab-msg-assistant'
                }`}
              >
                {msg.role === 'assistant' ? (
                  <div className="minitab-prose">
                    <MarkdownRenderer content={msg.content} messageId={msg.id} />
                  </div>
                ) : (
                  <p dir="auto">{msg.content}</p>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Input */}
      <MiniTabInput onSend={handleSend} disabled={isStreaming} />
    </div>
  );
}

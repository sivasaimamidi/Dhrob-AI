import { useMiniTabStore } from '../../stores/miniTabStore';
import { useConversationStore } from '../../stores/conversationStore';
import type { MiniTabHistoryEntry } from '../../types';

function formatRelativeTime(timestamp: number): string {
  const diff = Date.now() - timestamp;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function MiniTabHistoryPanel() {
  const historyPanelOpen = useMiniTabStore((s) => s.historyPanelOpen);
  const historyEntries = useMiniTabStore((s) => s.historyEntries);
  const closeHistoryPanel = useMiniTabStore((s) => s.closeHistoryPanel);
  const viewHistoryEntry = useMiniTabStore((s) => s.viewHistoryEntry);
  const activeConversationId = useConversationStore((s) => s.activeConversationId);

  if (!historyPanelOpen) return null;

  // Filter entries for current conversation, sorted newest first
  const entries: MiniTabHistoryEntry[] = Array.from(historyEntries.values())
    .filter((e) => !activeConversationId || e.conversationId === activeConversationId)
    .sort((a, b) => b.createdAt - a.createdAt);

  return (
    <div className="minitab-history-overlay" onClick={closeHistoryPanel}>
      <div
        className="minitab-history-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="MiniTab conversation history"
        id="minitab-history-panel"
      >
        {/* Header */}
        <div className="minitab-history-header">
          <div className="minitab-history-header-left">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <span className="minitab-history-title">MiniTab History</span>
          </div>
          <button
            onClick={closeHistoryPanel}
            className="minitab-history-close"
            aria-label="Close history panel"
            id="minitab-history-close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Entries list */}
        <div className="minitab-history-list">
          {entries.length === 0 ? (
            <div className="minitab-history-empty">
              <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}>
                <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" />
              </svg>
              <p>No MiniTab conversations yet</p>
              <p className="minitab-history-empty-sub">
                Select text in AI responses and ask follow-up questions. Your conversations will appear here.
              </p>
            </div>
          ) : (
            entries.map((entry) => {
              const userMsg = entry.messages.find((m) => m.role === 'user') || entry.messages[0];
              const assistantMsg = entry.messages.find((m) => m.role === 'assistant');

              return (
                <button
                  key={entry.selectionHash}
                  className="minitab-history-entry"
                  onClick={() => viewHistoryEntry(entry)}
                  id={`minitab-history-entry-${entry.selectionHash.slice(0, 8)}`}
                >
                  <div className="minitab-history-entry-top">
                    <span className="minitab-history-entry-badge">
                      {entry.messages.length} msg{entry.messages.length !== 1 ? 's' : ''}
                    </span>
                    <span className="minitab-history-entry-time">
                      {formatRelativeTime(entry.createdAt)}
                    </span>
                  </div>

                  {/* Context quote in vibrant teal italic matching selected view */}
                  <div className="minitab-history-entry-context">
                    <p>&ldquo;{entry.selectedText}&rdquo;</p>
                  </div>

                  {/* Messages preview styled like the selected MiniTab Chat view */}
                  {entry.messages.length > 0 && (
                    <div className="minitab-history-entry-messages">
                      {userMsg && (
                        <div className="minitab-history-msg minitab-history-msg-user">
                          <div className="minitab-history-msg-role">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                              <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>YOU</span>
                          </div>
                          <div className="minitab-history-msg-content">
                            <p>{userMsg.content}</p>
                          </div>
                        </div>
                      )}

                      {assistantMsg && (
                        <div className="minitab-history-msg minitab-history-msg-assistant">
                          <div className="minitab-history-msg-role">
                            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                              <path d="M12 2a4 4 0 014 4v2h2a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2h2V6a4 4 0 014-4z" />
                              <circle cx="9" cy="14" r="1" />
                              <circle cx="15" cy="14" r="1" />
                            </svg>
                            <span>DHROB AI</span>
                          </div>
                          <div className="minitab-history-msg-content minitab-history-msg-content-ai">
                            <p>{assistantMsg.content.slice(0, 140)}{assistantMsg.content.length > 140 ? '…' : ''}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

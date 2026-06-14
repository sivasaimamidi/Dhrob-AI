import { useMiniTabStore } from '../../stores/miniTabStore';
import MarkdownRenderer from '../Chat/MarkdownRenderer';

export default function MiniTabHistoryViewer() {
  const viewingEntry = useMiniTabStore((s) => s.viewingHistoryEntry);
  const viewHistoryEntry = useMiniTabStore((s) => s.viewHistoryEntry);

  if (!viewingEntry) return null;

  return (
    <div className="minitab-history-overlay" onClick={() => viewHistoryEntry(null)}>
      <div
        className="minitab-viewer-panel"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="MiniTab conversation viewer"
        id="minitab-history-viewer"
      >
        {/* Header */}
        <div className="minitab-viewer-header">
          <button
            onClick={() => viewHistoryEntry(null)}
            className="minitab-viewer-back"
            aria-label="Back to history list"
            id="minitab-viewer-back"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <div className="minitab-viewer-header-info">
            <span className="minitab-viewer-title">MiniTab Chat</span>
            <span className="minitab-viewer-count">{viewingEntry.messages.length} messages</span>
          </div>
          <button
            onClick={() => viewHistoryEntry(null)}
            className="minitab-viewer-close"
            aria-label="Close viewer"
            id="minitab-viewer-close"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Selected text context */}
        <div className="minitab-viewer-context">
          <p>&ldquo;{viewingEntry.selectedText}&rdquo;</p>
        </div>

        {/* Messages */}
        <div className="minitab-viewer-messages">
          {viewingEntry.messages.map((msg) => (
            <div
              key={msg.id}
              className={`minitab-viewer-msg ${
                msg.role === 'user' ? 'minitab-viewer-msg-user' : 'minitab-viewer-msg-assistant'
              }`}
            >
              <div className="minitab-viewer-msg-role">
                {msg.role === 'user' ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a4 4 0 014 4v2h2a2 2 0 012 2v8a2 2 0 01-2 2H6a2 2 0 01-2-2v-8a2 2 0 012-2h2V6a4 4 0 014-4z" />
                    <circle cx="9" cy="14" r="1" />
                    <circle cx="15" cy="14" r="1" />
                  </svg>
                )}
                <span>{msg.role === 'user' ? 'You' : 'Dhrob AI'}</span>
              </div>
              <div className="minitab-viewer-msg-content">
                {msg.role === 'assistant' ? (
                  <div className="minitab-prose">
                    <MarkdownRenderer content={msg.content} messageId={msg.id} />
                  </div>
                ) : (
                  <p>{msg.content}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

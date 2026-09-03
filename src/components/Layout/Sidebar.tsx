import { useMemo, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConversationStore } from '../../stores/conversationStore';
import { useSettingsStore } from '../../stores/settingsStore';

interface SidebarProps {
  onClose: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const navigate = useNavigate();
  const conversations = useConversationStore((s) => s.conversations);
  const activeConversationId = useConversationStore((s) => s.activeConversationId);
  const createConversation = useConversationStore((s) => s.createConversation);
  const deleteConversation = useConversationStore((s) => s.deleteConversation);
  const renameConversation = useConversationStore((s) => s.renameConversation);
  const togglePin = useConversationStore((s) => s.togglePin);
  const searchQuery = useConversationStore((s) => s.searchQuery);
  const setSearchQuery = useConversationStore((s) => s.setSearchQuery);
  const defaultModel = useSettingsStore((s) => s.defaultModel);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');

  const getDisplayTitle = useCallback((conv: { title?: string; messages?: Array<{ role: string; content: string }> }) => {
    const trimmed = conv.title?.trim();
    if (trimmed && trimmed !== 'New Conversation') {
      return trimmed;
    }
    const firstUserMsg = conv.messages?.find((m) => m.role === 'user');
    if (firstUserMsg && firstUserMsg.content?.trim()) {
      const text = firstUserMsg.content.trim().replace(/\n+/g, ' ');
      return text.length > 32 ? text.slice(0, 32) + '...' : text;
    }
    return 'New Conversation';
  }, []);

  const filteredConversations = useMemo(() => {
    const filtered = searchQuery
      ? conversations.filter((c) =>
          getDisplayTitle(c).toLowerCase().includes(searchQuery.toLowerCase())
        )
      : conversations;
    return [...filtered].sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return b.updatedAt - a.updatedAt;
    });
  }, [conversations, searchQuery, getDisplayTitle]);

  const handleNewChat = () => {
    const id = createConversation(defaultModel);
    navigate(`/chat/${id}`);
    onClose();
  };

  const handleSelectConversation = (id: string) => {
    navigate(`/chat/${id}`);
    onClose();
  };

  const handleStartRename = (id: string, currentTitle: string) => {
    setEditingId(id);
    setEditTitle(currentTitle);
  };

  const handleFinishRename = async (id: string) => {
    if (editTitle.trim()) {
      await renameConversation(id, editTitle.trim());
    }
    setEditingId(null);
    setEditTitle('');
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this conversation?')) {
      await deleteConversation(id);
      if (activeConversationId === id) {
        navigate('/chat');
      }
    }
  };

  return (
    <div style={{
      height: '100%',
      display: 'flex',
      flexDirection: 'column',
      background: 'linear-gradient(180deg, #06061a 0%, #04040f 100%)',
      borderRight: '1px solid rgba(124,58,237,0.12)',
    }}>
      {/* Header */}
      <div style={{ padding: 16, borderBottom: '1px solid rgba(124,58,237,0.1)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontFamily: '"Inter", sans-serif', fontSize: 15, fontWeight: 500, color: '#fff', letterSpacing: '-0.03em' }}>
              Dhrob{' '}
              <span style={{
                background: 'linear-gradient(90deg, #27F3A9 0%, #7c3aed 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>AI</span>
            </span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden"
            style={{ background: 'none', border: 'none', color: 'rgba(155,120,255,0.5)', cursor: 'pointer', padding: 4 }}
            aria-label="Close sidebar"
            id="sidebar-close-button"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <button
          onClick={handleNewChat}
          className="green-glow-btn"
          style={{ width: '100%', fontSize: 13, padding: '10px 16px' }}
          id="new-chat-button"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 5v14M5 12h14" />
          </svg>
          New Chat
        </button>
      </div>

      {/* Search */}
      <div style={{ padding: '10px 16px 0' }}>
        <input
          type="text"
          placeholder="Search..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          style={{
            width: '100%',
            padding: '7px 12px',
            background: 'rgba(124,58,237,0.06)',
            border: '1px solid rgba(124,58,237,0.12)',
            borderRadius: 8,
            color: 'rgba(220,210,255,0.8)',
            fontSize: 12,
            fontFamily: '"Inter", sans-serif',
            outline: 'none',
          }}
          id="sidebar-search-input"
        />
      </div>

      {/* Conversation List */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '8px 8px' }}>
        {filteredConversations.length === 0 ? (
          <div style={{ padding: '32px 16px', textAlign: 'center' }}>
            <p style={{ fontSize: 12, color: 'rgba(155,120,255,0.3)' }}>
              {searchQuery ? 'No matches.' : 'No conversations yet.'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {filteredConversations.map((conv) => (
              <div
                key={conv.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '9px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  fontSize: 13,
                  fontWeight: conv.id === activeConversationId ? 500 : 400,
                  color: conv.id === activeConversationId ? '#27F3A9' : 'rgba(235, 230, 255, 0.88)',
                  background: conv.id === activeConversationId ? 'rgba(124,58,237,0.18)' : 'transparent',
                  border: conv.id === activeConversationId ? '1px solid rgba(39,243,169,0.3)' : '1px solid transparent',
                  transition: 'all 0.15s ease',
                }}
                onClick={() => handleSelectConversation(conv.id)}
                onMouseEnter={e => {
                  if (conv.id !== activeConversationId) {
                    (e.currentTarget as HTMLElement).style.background = 'rgba(124,58,237,0.1)';
                    (e.currentTarget as HTMLElement).style.color = '#ffffff';
                  }
                }}
                onMouseLeave={e => {
                  if (conv.id !== activeConversationId) {
                    (e.currentTarget as HTMLElement).style.background = 'transparent';
                    (e.currentTarget as HTMLElement).style.color = 'rgba(235, 230, 255, 0.88)';
                  }
                }}
              >
                {conv.pinned && <span style={{ fontSize: 10, flexShrink: 0 }}>📌</span>}

                {editingId === conv.id ? (
                  <input
                    type="text"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    onBlur={() => handleFinishRename(conv.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleFinishRename(conv.id);
                      if (e.key === 'Escape') setEditingId(null);
                    }}
                    style={{ flex: 1, fontSize: 13, background: 'transparent', border: 'none', borderBottom: '1px solid #7c3aed', outline: 'none', color: '#fff' }}
                    autoFocus
                    onClick={(e) => e.stopPropagation()}
                  />
                ) : (
                  <span
                    style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                    title={getDisplayTitle(conv)}
                  >
                    {getDisplayTitle(conv)}
                  </span>
                )}

                {/* Action buttons — show on hover via CSS class */}
                <div className="group" style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 2, opacity: 0, transition: 'opacity 0.15s' }}
                  onMouseEnter={e => (e.currentTarget.style.opacity = '1')}
                  onMouseLeave={e => (e.currentTarget.style.opacity = '0')}
                >
                  <button onClick={(e) => { e.stopPropagation(); togglePin(conv.id); }} style={{ padding: 3, background: 'none', border: 'none', color: 'rgba(155,120,255,0.5)', cursor: 'pointer', borderRadius: 4 }} aria-label="Pin" title={conv.pinned ? 'Unpin' : 'Pin'}>
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 17v5M9 2h6l-1 7h4l-7 8 1-5H8l1-10z" /></svg>
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleStartRename(conv.id, getDisplayTitle(conv)); }} style={{ padding: 3, background: 'none', border: 'none', color: 'rgba(155,120,255,0.5)', cursor: 'pointer', borderRadius: 4 }} aria-label="Rename" title="Rename">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 3a2.85 2.85 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
                  </button>
                  <button onClick={(e) => { e.stopPropagation(); handleDelete(conv.id); }} style={{ padding: 3, background: 'none', border: 'none', color: 'rgba(200,80,80,0.7)', cursor: 'pointer', borderRadius: 4 }} aria-label="Delete" title="Delete">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" /></svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: 12, borderTop: '1px solid rgba(124,58,237,0.08)' }}>
        <button
          onClick={() => { navigate('/settings'); onClose(); }}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 8,
            padding: '8px 12px', background: 'none', border: 'none',
            color: 'rgba(155,120,255,0.4)', cursor: 'pointer', fontSize: 12,
            fontFamily: '"Inter", sans-serif', borderRadius: 6,
            transition: 'color 0.2s',
          }}
          onMouseEnter={e => (e.currentTarget.style.color = 'rgba(155,120,255,0.8)')}
          onMouseLeave={e => (e.currentTarget.style.color = 'rgba(155,120,255,0.4)')}
          id="sidebar-settings-button"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
          </svg>
          Settings
        </button>
      </div>
    </div>
  );
}

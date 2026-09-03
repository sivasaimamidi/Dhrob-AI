import { useSettingsStore } from '../../stores/settingsStore';
import { useVoiceStore } from '../../stores/voiceStore';
import type { LLMModel } from '../../types';

interface HeaderProps {
  onToggleSidebar: () => void;
}

export default function Header({ onToggleSidebar }: HeaderProps) {
  const defaultModel = useSettingsStore((s) => s.defaultModel);
  const setDefaultModel = useSettingsStore((s) => s.setDefaultModel);
  const ttsStatus = useVoiceStore((s) => s.ttsStatus);
  const stopSpeaking = useVoiceStore((s) => s.stopSpeaking);

  return (
    <header style={{
      height: 48,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 16px',
      borderBottom: '1px solid rgba(124,58,237,0.1)',
      background: 'rgba(4,4,15,0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
      flexShrink: 0,
    }}>
      {/* Left: hamburger */}
      <button
        onClick={onToggleSidebar}
        className="lg:hidden"
        style={{ background: 'none', border: 'none', color: 'rgba(155,120,255,0.5)', cursor: 'pointer', padding: 6 }}
        aria-label="Toggle sidebar"
        id="header-menu-button"
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>

      {/* Right: model selector + stop voice */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 'auto' }}>
        {ttsStatus === 'speaking' && (
          <button
            onClick={stopSpeaking}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              borderRadius: 8,
              padding: '5px 12px',
              color: '#f87171',
              fontSize: 11,
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s ease',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.25)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'rgba(239, 68, 68, 0.15)')}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <rect x="6" y="6" width="12" height="12" rx="1" />
            </svg>
            Stop Voice
          </button>
        )}

        <select
          value={defaultModel}
          onChange={(e) => setDefaultModel(e.target.value as LLMModel)}
          style={{
            fontSize: 11,
            background: 'rgba(124,58,237,0.08)',
            border: '1px solid rgba(124,58,237,0.15)',
            borderRadius: 8,
            padding: '5px 10px',
            color: '#fff',
            fontFamily: '"Inter", sans-serif',
            outline: 'none',
            cursor: 'pointer',
          }}
          id="header-model-selector"
          aria-label="Select AI model"
        >
          <option value="gemini-2.5-flash" style={{ background: '#0a0820', color: '#fff' }}>Gemini 2.5 Flash ⚡</option>
          <option value="gemini-2.5-flash-lite" style={{ background: '#0a0820', color: '#fff' }}>Gemini 2.5 Flash-Lite</option>
          <option value="gemini-3.5-flash" style={{ background: '#0a0820', color: '#fff' }}>Gemini 3.5 Flash</option>
          <option value="gemini-3-flash-preview" style={{ background: '#0a0820', color: '#fff' }}>Gemini 3 Flash Preview</option>
          <option value="gemini-flash-latest" style={{ background: '#0a0820', color: '#fff' }}>Gemini Flash Latest</option>
        </select>
      </div>
    </header>
  );
}

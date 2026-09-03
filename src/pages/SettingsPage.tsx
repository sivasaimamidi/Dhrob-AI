import { Link } from 'react-router-dom';
import { useSettingsStore } from '../stores/settingsStore';
import type { LLMModel } from '../types';

export default function SettingsPage() {
  const settings = useSettingsStore();

  return (
    <div style={{
      minHeight: '100vh',
      background: 'radial-gradient(circle at 0% 0%, #0e0820 0%, #04040f 50%)',
      color: 'rgba(230,220,255,0.9)',
      fontFamily: '"Inter", sans-serif',
      paddingBottom: 60,
    }}>
      {/* Header */}
      <header style={{
        height: 64,
        display: 'flex',
        alignItems: 'center',
        padding: '0 24px',
        borderBottom: '1px solid rgba(124,58,237,0.1)',
        background: 'rgba(4,4,15,0.7)',
        backdropFilter: 'blur(20px)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}>
        <div style={{ maxWidth: 800, width: '100%', margin: '0 auto', display: 'flex', alignItems: 'center', gap: 16 }}>
          <Link to="/chat" style={{
            width: 32, height: 32, borderRadius: 8,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(124,58,237,0.1)', border: '1px solid rgba(124,58,237,0.2)',
            color: 'rgba(155,120,255,0.7)', transition: 'all 0.2s'
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 style={{ fontSize: 18, fontWeight: 500, letterSpacing: '-0.01em', color: '#fff' }}>Dashboard Settings</h1>
        </div>
      </header>

      <main style={{ maxWidth: 800, margin: '0 auto', padding: '40px 24px', display: 'flex', flexDirection: 'column', gap: 24 }}>
        
        {/* AI Model Card */}
        <section style={{
          padding: 24, borderRadius: 16,
          background: 'rgba(30,15,70,0.2)',
          border: '1px solid rgba(124,58,237,0.15)',
          boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 500, color: '#27F3A9', marginBottom: 20, letterSpacing: '0.05em', textTransform: 'uppercase' }}>AI Configuration</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <label style={{ fontSize: 12, color: 'rgba(155,120,255,0.6)' }}>Default Reasoning Model</label>
            <select
              value={settings.defaultModel}
              onChange={(e) => settings.setDefaultModel(e.target.value as LLMModel)}
              style={{
                width: '100%',
                padding: '12px 16px',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(124,58,237,0.25)',
                borderRadius: 12,
                color: '#fff',
                fontSize: 14,
                outline: 'none',
                cursor: 'pointer',
                appearance: 'none',
              }}
              id="model-selector"
            >
              <option value="gemini-2.5-flash" style={{ background: '#0a0820' }}>Gemini 2.5 Flash — Ultra Fast ⚡</option>
              <option value="gemini-2.5-flash-lite" style={{ background: '#0a0820' }}>Gemini 2.5 Flash-Lite — Lightweight</option>
              <option value="gemini-3.5-flash" style={{ background: '#0a0820' }}>Gemini 3.5 Flash — Next-Gen Intelligence</option>
              <option value="gemini-3-flash-preview" style={{ background: '#0a0820' }}>Gemini 3 Flash Preview</option>
              <option value="gemini-flash-latest" style={{ background: '#0a0820' }}>Gemini Flash Latest</option>
            </select>
          </div>
        </section>

        {/* Voice & Accessibility */}
        <section style={{
          padding: 24, borderRadius: 16,
          background: 'rgba(30,15,70,0.2)',
          border: '1px solid rgba(124,58,237,0.15)',
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 500, color: '#27F3A9', marginBottom: 20, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Voice & Interaction</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: 15, color: '#fff', marginBottom: 4 }}>Text-to-Speech</div>
                <div style={{ fontSize: 12, color: 'rgba(155,120,255,0.5)' }}>AI will read responses aloud</div>
              </div>
              <button
                onClick={() => settings.setVoiceSettings({ ttsEnabled: !settings.voice.ttsEnabled })}
                style={{
                  width: 44, height: 22, borderRadius: 20, position: 'relative',
                  background: settings.voice.ttsEnabled ? '#27F3A9' : 'rgba(124,58,237,0.15)',
                  border: 'none', cursor: 'pointer', transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
                id="tts-toggle"
              >
                <div style={{
                  width: 18, height: 18, borderRadius: '50%', background: '#fff',
                  position: 'absolute', top: 2, left: settings.voice.ttsEnabled ? 24 : 2,
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
                }} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <label style={{ fontSize: 14, color: '#fff' }}>Speech Rate</label>
                <span style={{ fontSize: 13, color: '#27F3A9' }}>{settings.voice.ttsSpeed}x</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="2"
                step="0.1"
                value={settings.voice.ttsSpeed}
                onChange={(e) => settings.setVoiceSettings({ ttsSpeed: parseFloat(e.target.value) })}
                style={{
                  width: '100%', accentColor: '#27F3A9', height: 4, borderRadius: 2,
                  background: 'rgba(124,58,237,0.2)', appearance: 'none',
                }}
                id="tts-speed-slider"
              />
            </div>
          </div>
        </section>

        {/* Features Card */}
        <section style={{
          padding: 24, borderRadius: 16,
          background: 'rgba(30,15,70,0.2)',
          border: '1px solid rgba(124,58,237,0.15)',
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 500, color: '#27F3A9', marginBottom: 20, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Advanced Features</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {[
              { label: 'Socratic Mode', desc: 'AI asks questions to guide your learning', value: settings.socraticMode, setter: settings.setSocraticMode, id: 'socratic-toggle' },
              { label: 'Quiz Mode', desc: 'Automatically generate quizzes from content', value: settings.quizMode, setter: settings.setQuizMode, id: 'quiz-toggle' },
              { label: 'Code Trace Viz', desc: 'Visual step-through for complex code', value: settings.codeTraceViz, setter: settings.setCodeTraceViz, id: 'trace-toggle' },
            ].map((item) => (
              <div key={item.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: 15, color: '#fff', marginBottom: 4 }}>{item.label}</div>
                  <div style={{ fontSize: 12, color: 'rgba(155,120,255,0.5)' }}>{item.desc}</div>
                </div>
                <button
                  onClick={() => item.setter(!item.value)}
                  style={{
                    width: 44, height: 22, borderRadius: 20, position: 'relative',
                    background: item.value ? '#27F3A9' : 'rgba(124,58,237,0.15)',
                    border: 'none', cursor: 'pointer', transition: 'all 0.3s',
                  }}
                  id={item.id}
                >
                  <div style={{
                    width: 18, height: 18, borderRadius: '50%', background: '#fff',
                    position: 'absolute', top: 2, left: item.value ? 24 : 2,
                    transition: 'all 0.3s',
                  }} />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Danger Zone */}
        <section style={{
          padding: 24, borderRadius: 16,
          background: 'rgba(239, 68, 68, 0.03)',
          border: '1px solid rgba(239, 68, 68, 0.15)',
        }}>
          <h2 style={{ fontSize: 14, fontWeight: 500, color: '#f87171', marginBottom: 20, letterSpacing: '0.05em', textTransform: 'uppercase' }}>System Recovery</h2>
          <p style={{ fontSize: 13, color: 'rgba(248, 113, 113, 0.6)', marginBottom: 20 }}>This will erase all local conversations and reset settings to default.</p>
          <button
            onClick={() => {
              if (confirm('Are you sure you want to clear all data? This cannot be undone.')) {
                import('../services/db').then((db) => db.clearAllData());
                settings.resetSettings();
              }
            }}
            style={{
              padding: '12px 24px', borderRadius: 12,
              background: 'transparent',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              color: '#f87171',
              fontSize: 14, fontWeight: 500,
              cursor: 'pointer', transition: 'all 0.2s',
              width: '100%',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = 'rgba(239, 68, 68, 0.1)'; }}
            onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; }}
            id="clear-data-button"
          >
            Clear Local Storage
          </button>
        </section>

      </main>
    </div>
  );
}

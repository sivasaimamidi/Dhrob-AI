import BubbleMenu from '../components/Landing/BubbleMenu';
import SpotlightReveal from '../components/Landing/SpotlightReveal';
import FeatureIcon from '../components/Landing/FeatureIcon';
import StatCard from '../components/Landing/StatCard';
import { Link } from 'react-router-dom';

const NAV_ITEMS = [
  { label: 'Features', href: '#features', rotation: -6, hoverBg: 'rgba(39,243,169,0.12)' },
  { label: 'How it works', href: '#how', rotation: 5, hoverBg: 'rgba(59,91,219,0.2)' },
  { label: 'Privacy', href: '/privacy', rotation: -4, hoverBg: 'rgba(124,58,237,0.2)' },
  { label: 'GitHub', href: 'https://github.com', rotation: 6, hoverBg: 'rgba(39,243,169,0.12)' },
];

const Logo = ({ fixed = false }: { fixed?: boolean }) => (
  <span style={{
    fontFamily: '"Inter", sans-serif',
    fontSize: 16,
    fontWeight: 500,
    color: '#fff',
    letterSpacing: '-0.03em',
    position: fixed ? 'fixed' : 'relative',
    top: fixed ? 30 : undefined,
    left: fixed ? 32 : undefined,
    zIndex: 100,
  }}>
    Dhrob{' '}
    <span style={{
      background: 'linear-gradient(90deg, #27F3A9 0%, #7c3aed 100%)',
      WebkitBackgroundClip: 'text',
      WebkitTextFillColor: 'transparent',
      backgroundClip: 'text',
    }}>AI</span>
  </span>
);

export default function Landing() {
  return (
    <div style={{ background: '#04040f', color: '#fff', minHeight: '100vh' }}>
      <Logo fixed />
      <BubbleMenu items={NAV_ITEMS} style={{ top: 26, right: 28 }} />

      {/* ════ HERO ════ */}
      <section style={{
        position: 'sticky', top: 0, zIndex: 0,
        width: '100%', height: '100dvh',
        overflow: 'hidden',
        display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
        background: '#04040f',
      }}>
        <SpotlightReveal
          overlayImageSrc="https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=1920&q=80"
          revealImageSrc="https://images.unsplash.com/photo-1629904853893-c2c8981a1dc5?w=1920&q=80"
          baseRadius={360}
        />
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1,
          background: `
            radial-gradient(ellipse 50% 40% at 80% 15%, rgba(124,58,237,0.18) 0%, transparent 65%),
            radial-gradient(ellipse 45% 35% at 5% 85%, rgba(59,91,219,0.15) 0%, transparent 60%),
            radial-gradient(ellipse 35% 30% at 50% 50%, rgba(60,20,120,0.08) 0%, transparent 70%)
          `,
        }} />

        <div style={{
          position: 'relative', zIndex: 10,
          padding: '0 5% 9vh',
          display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
        }}>
          <h1 style={{
            fontFamily: '"Inter", sans-serif',
            fontSize: 'clamp(2.2rem, 6vw, 5.8rem)',
            fontWeight: 300,
            lineHeight: 1.08,
            letterSpacing: '-0.025em',
            marginBottom: '2rem',
            maxWidth: '82vw',
          }}>
            <span className="gradient-text" style={{ display: 'block' }}>The AI that stays</span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 'clamp(10px, 2vw, 20px)', flexWrap: 'wrap', color: '#fff' }}>
              <span>where you</span>
              <FeatureIcon type="select" size={88} />
              <span className="gradient-text-soft">read.</span>
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 'clamp(10px, 2vw, 20px)', flexWrap: 'wrap', marginTop: 4 }}>
              <span style={{ color: 'rgba(155,120,255,0.5)' }}>Ask</span>
              <FeatureIcon type="minitab" size={88} />
              <span style={{ color: 'rgba(155,120,255,0.5)' }}>inline.</span>
              <FeatureIcon type="voice" size={88} />
              <span style={{ color: 'rgba(155,120,255,0.5)' }}>Voice.</span>
            </span>
          </h1>

          <p style={{ fontSize: 'clamp(0.85rem, 1.6vw, 1.05rem)', color: 'rgba(180,160,255,0.5)', fontWeight: 300, lineHeight: 1.7, maxWidth: 440, marginBottom: '2.2rem' }}>
            Understand any response without losing your place.
            Select text, ask inline, hear the answer — all in one flow.
          </p>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap' }}>
            <Link to="/chat" className="green-glow-btn">Start for free →</Link>
            <a href="#how" style={{ color: 'rgba(155,120,255,0.4)', fontSize: 13, textDecoration: 'none', fontWeight: 300, letterSpacing: '0.04em', transition: 'color 0.2s' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(155,120,255,0.9)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(155,120,255,0.4)')}>
              See how it works ↓
            </a>
          </div>
        </div>
      </section>

      {/* ════ PROBLEM + STATS ════ */}
      <section id="features" className="violet-texture" style={{
        position: 'relative', zIndex: 10,
        width: '100%', minHeight: '100dvh',
        background: '#070720',
        display: 'flex', flexDirection: 'column', justifyContent: 'center',
        padding: '12vh 5%',
        boxShadow: '0 -40px 100px rgba(4,4,15,0.9)',
      }}>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: '8vh', position: 'relative', zIndex: 1 }}>
          <StatCard stat="2.5s" statColor="#27F3A9" title="First spoken word" subtitle="Voice streams before LLM finishes" glowColor="rgba(39,243,169,0.1)" />
          <StatCard stat="0" statColor="rgba(200,180,255,0.9)" title="Scrolls to resolve a doubt" subtitle="Mini tab keeps you exactly in place" glowColor="rgba(124,58,237,0.1)" />
          <StatCard stat="∞" statColor="#7c3aed" title="Free, always" subtitle="Groq-powered — no credit card needed" glowColor="rgba(124,58,237,0.12)" />
        </div>

        <h2 style={{
          fontFamily: '"Inter", sans-serif',
          fontSize: 'clamp(1.9rem, 4.5vw, 4.2rem)',
          fontWeight: 300, lineHeight: 1.1, letterSpacing: '-0.022em',
          maxWidth: '60vw', marginBottom: '8vh',
          position: 'relative', zIndex: 1,
        }}>
          <span className="gradient-text" style={{ display: 'block' }}>ChatGPT makes you</span>
          <span style={{ color: '#fff', display: 'block' }}>scroll and lose your</span>
          <span style={{ fontFamily: '"Instrument Serif", serif', fontStyle: 'italic', fontWeight: 300, color: 'rgba(155,120,255,0.45)', display: 'block' }}>
            place, every single time.
          </span>
        </h2>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(270px, 1fr))', gap: 14, position: 'relative', zIndex: 1 }}>
          {[
            { icon: 'select' as const, title: 'Select any text', body: 'Highlight any part of any AI response. A floating mini tab appears instantly — no new message, no scroll.', borderColor: 'rgba(39,243,169,0.2)' },
            { icon: 'minitab' as const, title: 'Ask inline', body: 'A mini chat tab opens exactly at your selection. Ask. Get the answer. Close it. You never left line 40.', borderColor: 'rgba(124,58,237,0.3)' },
            { icon: 'voice' as const, title: 'Voice, both ways', body: 'Speak your doubt, hear the answer — streamed sentence by sentence. Eyes on the code. Hands free.', borderColor: 'rgba(59,91,219,0.3)' },
          ].map((f, i) => (
            <div key={i} style={{
              background: 'linear-gradient(135deg, rgba(50,25,110,0.25) 0%, rgba(8,6,30,0.65) 100%)',
              backdropFilter: 'blur(30px)', WebkitBackdropFilter: 'blur(30px)',
              border: `1px solid ${f.borderColor}`, borderRadius: 12, padding: '26px 22px',
            }}>
              <div style={{ marginBottom: 16 }}><FeatureIcon type={f.icon} size={50} /></div>
              <h3 style={{ fontSize: 14, fontWeight: 500, color: '#fff', marginBottom: 8 }}>{f.title}</h3>
              <p style={{ fontSize: 12.5, color: 'rgba(180,160,255,0.42)', lineHeight: 1.75, fontWeight: 300 }}>{f.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════ HOW IT WORKS ════ */}
      <section id="how" className="blue-texture" style={{
        position: 'relative', zIndex: 10,
        width: '100%', minHeight: '65vh',
        background: '#0a0820',
        padding: '12vh 5%',
        borderTop: '1px solid rgba(59,91,219,0.12)',
      }}>
        <p style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'rgba(155,120,255,0.4)', marginBottom: '4vh', fontWeight: 400, position: 'relative', zIndex: 1 }}>
          How it works
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 52, maxWidth: 860, position: 'relative', zIndex: 1 }}>
          {[
            { n: '01', title: 'Chat normally', body: 'Use Dhrob AI like any AI chat. Ask anything. Responses render with full markdown, code blocks and math.' },
            { n: '02', title: 'Select what confuses you', body: 'Highlight any text, line, or code in the response. A mini chat icon appears right there — no new message.' },
            { n: '03', title: 'Resolve inline', body: 'Ask via text or voice. AI answers inside the mini tab. Close it. Continue from exactly where you stopped.' },
          ].map((s, i) => (
            <div key={i}>
              <span style={{ fontFamily: '"Instrument Serif", serif', fontStyle: 'italic', fontSize: 52, color: i === 0 ? 'rgba(39,243,169,0.22)' : i === 1 ? 'rgba(124,58,237,0.3)' : 'rgba(59,91,219,0.3)', lineHeight: 1, display: 'block', marginBottom: 16 }}>{s.n}</span>
              <h3 style={{ fontSize: 14, fontWeight: 500, color: '#fff', marginBottom: 10 }}>{s.title}</h3>
              <p style={{ fontSize: 12.5, color: 'rgba(180,160,255,0.38)', lineHeight: 1.8, fontWeight: 300 }}>{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ════ CTA ════ */}
      <section style={{
        padding: '10vh 5%',
        background: '#04040f',
        borderTop: '1px solid rgba(124,58,237,0.1)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 28,
        position: 'relative',
      }}>
        <div style={{ position: 'absolute', top: '20%', left: '50%', transform: 'translateX(-50%)', width: 400, height: 200, background: 'radial-gradient(ellipse, rgba(124,58,237,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <h2 style={{ fontFamily: '"Inter", sans-serif', fontSize: 'clamp(1.7rem, 3.8vw, 3.2rem)', fontWeight: 300, letterSpacing: '-0.022em', lineHeight: 1.1, position: 'relative', zIndex: 1 }}>
          <span className="gradient-text">Stop scrolling.</span>
          <br />
          <span style={{ color: '#fff' }}>Start understanding.</span>
        </h2>
        <Link to="/chat" className="green-glow-btn" style={{ fontSize: 15, padding: '14px 36px', position: 'relative', zIndex: 1 }}>
          Open Dhrob AI — it's free →
        </Link>
        <div style={{ display: 'flex', gap: 28, marginTop: 8, position: 'relative', zIndex: 1 }}>
          {['Privacy', 'Terms', 'GitHub'].map(l => (
            <a key={l} href="#" style={{ fontSize: 11, color: 'rgba(155,120,255,0.25)', textDecoration: 'none', letterSpacing: '0.06em', textTransform: 'uppercase' }}
              onMouseEnter={e => (e.currentTarget.style.color = 'rgba(155,120,255,0.7)')}
              onMouseLeave={e => (e.currentTarget.style.color = 'rgba(155,120,255,0.25)')}>
              {l}
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

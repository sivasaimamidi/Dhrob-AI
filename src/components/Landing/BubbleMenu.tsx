import { useState, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import { gsap } from 'gsap';

interface MenuItem { label: string; href: string; rotation?: number; hoverBg?: string; }
interface BubbleMenuProps { logo?: ReactNode; className?: string; style?: React.CSSProperties; items?: MenuItem[]; }

export default function BubbleMenu({ logo, className, style, items = [] }: BubbleMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const overlayRef = useRef<HTMLDivElement>(null);
  const bubblesRef = useRef<(HTMLAnchorElement | null)[]>([]);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);

  const toggle = () => { const next = !isOpen; if (next) setShowOverlay(true); setIsOpen(next); };

  useEffect(() => {
    const overlay = overlayRef.current;
    const bubbles = bubblesRef.current.filter(Boolean) as HTMLAnchorElement[];
    const labels = labelRefs.current.filter(Boolean) as HTMLSpanElement[];
    if (!overlay || !bubbles.length) return;
    if (isOpen) {
      gsap.set(overlay, { display: 'flex' });
      gsap.set(bubbles, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(labels, { y: 20, autoAlpha: 0 });
      bubbles.forEach((b, i) => {
        const tl = gsap.timeline({ delay: i * 0.09 });
        tl.to(b, { scale: 1, duration: 0.45, ease: 'back.out(1.5)' });
        if (labels[i]) tl.to(labels[i], { y: 0, autoAlpha: 1, duration: 0.38, ease: 'power3.out' }, '-=0.32');
      });
    } else if (showOverlay) {
      gsap.to(labels, { y: 18, autoAlpha: 0, duration: 0.16, ease: 'power3.in' });
      gsap.to(bubbles, { scale: 0, duration: 0.16, ease: 'power3.in', onComplete: () => { gsap.set(overlay, { display: 'none' }); setShowOverlay(false); } });
    }
  }, [isOpen, showOverlay]);

  return (
    <>
      <nav className={`bubble-menu fixed ${className ?? ''}`} style={style}>
        {logo}
        <button type="button" className={`bubble menu-btn ${isOpen ? 'open' : ''}`} onClick={toggle} aria-label="Toggle menu" style={{ background: 'rgba(10, 6, 30, 0.7)' }}>
          <span className="menu-line" /><span className="menu-line short" />
        </button>
      </nav>
      {showOverlay && (
        <div ref={overlayRef} className="bubble-menu-items">
          <ul className="pill-list">
            {items.map((item, idx) => (
              <li key={idx}>
                <a href={item.href} className="pill-link"
                  style={{ '--item-rot': `${item.rotation ?? 0}deg` } as React.CSSProperties}
                  ref={el => { bubblesRef.current[idx] = el; }}
                  onClick={toggle}
                  onMouseEnter={e => { if (item.hoverBg) (e.currentTarget as HTMLElement).style.background = item.hoverBg; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(40, 20, 90, 0.4)'; }}
                >
                  <span ref={el => { labelRefs.current[idx] = el; }}>{item.label}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

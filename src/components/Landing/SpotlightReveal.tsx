import { useEffect, useRef } from 'react';

interface SpotlightRevealProps { overlayImageSrc: string; revealImageSrc: string; baseRadius?: number; }

export default function SpotlightReveal({ overlayImageSrc, revealImageSrc, baseRadius = 360 }: SpotlightRevealProps) {
  const NUM = 6;
  const pts = useRef(Array.from({ length: NUM }, () => ({ x: -1000, y: -1000 })));

  useEffect(() => {
    let tx = -1000, ty = -1000;
    const onMove = (e: MouseEvent) => { tx = e.clientX; ty = e.clientY; };
    window.addEventListener('mousemove', onMove);
    let raf: number;
    const loop = () => {
      const p = pts.current;
      p[0].x += (tx - p[0].x) * 0.16; p[0].y += (ty - p[0].y) * 0.16;
      for (let i = 1; i < NUM; i++) { p[i].x += (p[i-1].x - p[i].x) * 0.3; p[i].y += (p[i-1].y - p[i].y) * 0.3; }
      p.forEach((pt, i) => {
        const el = document.getElementById(`srt-${i}`);
        if (el) { el.setAttribute('cx', String(pt.x)); el.setAttribute('cy', String(pt.y)); }
      });
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => { window.removeEventListener('mousemove', onMove); cancelAnimationFrame(raf); };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full z-0 overflow-hidden">
      <img src={revealImageSrc} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(135deg, rgba(59,40,180,0.35) 0%, rgba(10,5,40,0.4) 100%)', mixBlendMode: 'multiply' }} />
      <svg className="absolute inset-0 w-full h-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="srt-hole">
            <stop offset="0%" stopColor="#04040f" stopOpacity="1" />
            <stop offset="55%" stopColor="#07072a" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#04040f" stopOpacity="0" />
          </radialGradient>
          <mask id="srt-mask" maskContentUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
            <rect width="100%" height="100%" fill="white" />
            {Array.from({ length: NUM }).reverse().map((_, ri) => {
              const i = NUM - 1 - ri;
              return <circle key={i} id={`srt-${i}`} cx="-1000" cy="-1000" r={baseRadius - i * 28} fill="url(#srt-hole)" opacity={1 - i * 0.13} />;
            })}
          </mask>
        </defs>
        <image href={overlayImageSrc} width="100%" height="100%" preserveAspectRatio="xMidYMid slice" mask="url(#srt-mask)" />
      </svg>
    </div>
  );
}

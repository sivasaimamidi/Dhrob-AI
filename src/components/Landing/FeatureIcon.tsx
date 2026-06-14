interface FeatureIconProps { type: 'select' | 'minitab' | 'voice'; size?: number; }

export default function FeatureIcon({ type, size = 90 }: FeatureIconProps) {
  const cs = `clamp(52px, 10vw, ${size}px)`;

  const icons = {
    select: (
      <svg viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        <rect x="12" y="18" width="66" height="5" rx="2.5" fill="rgba(155,120,255,0.2)" />
        <rect x="12" y="31" width="66" height="5" rx="2.5" fill="rgba(155,120,255,0.2)" />
        <rect x="12" y="28" width="50" height="11" rx="2" fill="rgba(39,243,169,0.13)">
          <animate attributeName="opacity" values="0;0;1;1;1;0" dur="2.8s" repeatCount="indefinite" />
        </rect>
        <rect x="12" y="31" width="50" height="5" rx="2.5" fill="rgba(39,243,169,0.55)">
          <animate attributeName="width" values="0;50;50;50;0" dur="2.8s" repeatCount="indefinite" />
        </rect>
        <rect x="12" y="44" width="66" height="5" rx="2.5" fill="rgba(155,120,255,0.2)" />
        <rect x="12" y="57" width="42" height="5" rx="2.5" fill="rgba(155,120,255,0.12)" />
        <polygon points="60,28 60,42 63,38 66,44 68,43 65,37 69,37" fill="rgba(255,255,255,0.7)">
          <animate attributeName="opacity" values="0;0;0;1;1;0" dur="2.8s" repeatCount="indefinite" />
        </polygon>
      </svg>
    ),
    minitab: (
      <svg viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        <rect x="8" y="12" width="55" height="4" rx="2" fill="rgba(155,120,255,0.2)" />
        <rect x="8" y="22" width="42" height="4" rx="2" fill="rgba(39,243,169,0.4)" />
        <rect x="8" y="32" width="55" height="4" rx="2" fill="rgba(155,120,255,0.2)" />
        <rect x="26" y="40" width="57" height="40" rx="7" fill="rgba(12,8,40,0.97)" stroke="rgba(124,58,237,0.5)" strokeWidth="0.9">
          <animate attributeName="opacity" values="0;0;1;1" dur="1.8s" repeatCount="indefinite" />
        </rect>
        <rect x="26" y="40" width="57" height="2.5" rx="1.5" fill="rgba(39,243,169,0.4)">
          <animate attributeName="opacity" values="0;0;1;1" dur="1.8s" repeatCount="indefinite" />
        </rect>
        <rect x="33" y="50" width="38" height="3" rx="1.5" fill="rgba(255,255,255,0.28)">
          <animate attributeName="opacity" values="0;0;1;1" dur="1.8s" repeatCount="indefinite" />
        </rect>
        <rect x="33" y="58" width="26" height="3" rx="1.5" fill="rgba(39,243,169,0.55)">
          <animate attributeName="opacity" values="0;0;0;1" dur="1.8s" repeatCount="indefinite" />
        </rect>
        <rect x="33" y="67" width="38" height="3" rx="1.5" fill="rgba(155,120,255,0.25)">
          <animate attributeName="opacity" values="0;0;0;1" dur="1.8s" repeatCount="indefinite" />
        </rect>
      </svg>
    ),
    voice: (
      <svg viewBox="0 0 90 90" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ width: '100%', height: '100%' }}>
        <circle cx="45" cy="45" r="22" fill="none" stroke="rgba(124,58,237,0.2)" strokeWidth="0.8" />
        <circle cx="45" cy="45" r="14" fill="none" stroke="rgba(39,243,169,0.15)" strokeWidth="0.6" />
        {[12,20,28,36,44,52,60,68,76].map((x, i) => {
          const heights = [10,20,30,18,38,22,28,16,10];
          const h = heights[i];
          const delay = `${i * 0.1}s`;
          return (
            <rect key={i} x={x} y={(90-h)/2} width="5" height={h} rx="2.5"
              fill={i === 4 ? 'rgba(39,243,169,0.9)' : i % 2 === 0 ? 'rgba(39,243,169,0.35)' : 'rgba(124,58,237,0.5)'}>
              <animate attributeName="height" values={`${h};${h*0.35};${h};`} dur="1.1s" begin={delay} repeatCount="indefinite" />
              <animate attributeName="y" values={`${(90-h)/2};${(90-h*0.35)/2};${(90-h)/2};`} dur="1.1s" begin={delay} repeatCount="indefinite" />
            </rect>
          );
        })}
      </svg>
    ),
  };

  return (
    <span style={{
      display: 'inline-block',
      verticalAlign: 'middle',
      borderRadius: '50%',
      overflow: 'hidden',
      background: 'linear-gradient(135deg, rgba(60,30,120,0.5) 0%, rgba(10,8,35,0.8) 100%)',
      border: '1px solid rgba(124,58,237,0.3)',
      boxShadow: '0 0 18px rgba(124,58,237,0.15)',
      width: cs, height: cs, flexShrink: 0,
    }}>
      {icons[type]}
    </span>
  );
}
